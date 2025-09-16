import os
from datetime import datetime, timedelta
from typing import Optional, List

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from prometheus_client import Gauge, Counter, generate_latest, CONTENT_TYPE_LATEST
from fastapi.responses import Response

import models, schemas
from database import SessionLocal, engine

# ---------- INIT ----------
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="IoT Monitoring API")

# Middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
SECRET_KEY = "supersecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/login")
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


# ---------- DATABASE ----------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------- UTILS ----------
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    cred_exc = HTTPException(status_code=401, detail="Could not validate credentials")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise cred_exc
    except JWTError:
        raise cred_exc
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise cred_exc
    return user


# ---------- PROMETHEUS ----------
TEMP_GAUGE = Gauge("iot_temperature_celsius", "Current temperature value")
HUM_GAUGE = Gauge("iot_humidity_percent", "Current humidity value")
USERS_COUNT = Gauge("iot_users_count", "Number of registered users")
LOGIN_COUNTER = Counter("iot_login_total", "Total successful logins")
COMMENT_COUNTER = Counter("iot_comments_total", "Total comments posted")


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


# ---------- AUTH / USER ----------
@app.post("/api/register")
def register(body: schemas.RegisterRequest, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == body.email).first():
        raise HTTPException(status_code=400, detail="Email already used")

    hashed = pwd_context.hash(body.password)
    user = models.User(
        email=body.email,
        firstname=body.firstname,
        lastname=body.lastname,
        password=hashed,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    USERS_COUNT.set(db.query(models.User).count())
    db.add(models.Activity(user_id=user.id, action="register"))
    db.commit()
    return {"msg": "User created", "id": user.id}


@app.post("/api/login", response_model=schemas.AuthResponse)
def login(body: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == body.email).first()
    if not user or not pwd_context.verify(body.password, user.password):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user.is_online = True
    user.last_login = datetime.utcnow()
    db.add(user)
    db.add(models.Activity(user_id=user.id, action="login"))
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.email, "uid": user.id})
    LOGIN_COUNTER.inc()
    USERS_COUNT.set(db.query(models.User).count())
    return {"access_token": token, "token_type": "bearer"}


@app.post("/api/logout")
def logout(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    current_user.is_online = False
    db.add(current_user)
    db.add(models.Activity(user_id=current_user.id, action="logout"))
    db.commit()
    return {"msg": "Logged out"}


@app.get("/api/profile", response_model=schemas.ProfileOut)
def get_profile(current_user: models.User = Depends(get_current_user)):
    return schemas.ProfileOut(
        id=current_user.id,
        email=current_user.email,
        firstname=current_user.firstname,
        lastname=current_user.lastname,
        profile_pic=current_user.profile_pic,
        registered_at=current_user.registered_at,
        last_login=current_user.last_login,
        is_online=current_user.is_online
    )


@app.put("/api/profile")
def update_profile(
    firstname: Optional[str] = Form(None),
    lastname: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if email:
        exists = db.query(models.User).filter(models.User.email == email, models.User.id != current_user.id).first()
        if exists:
            raise HTTPException(status_code=400, detail="Email already used")
        current_user.email = email
    if firstname is not None:
        current_user.firstname = firstname
    if lastname is not None:
        current_user.lastname = lastname

    if file:
        uploads_dir = os.path.join(os.getcwd(), "uploads")
        os.makedirs(uploads_dir, exist_ok=True)
        filename = f"user_{current_user.id}_{int(datetime.utcnow().timestamp())}_{file.filename}"
        path = os.path.join(uploads_dir, filename)
        with open(path, "wb") as f:
            f.write(file.file.read())
        current_user.profile_pic = f"/uploads/{filename}"

    db.add(current_user)
    db.add(models.Activity(user_id=current_user.id, action="update_profile"))
    db.commit()
    return {"msg": "Profile updated"}


@app.post("/api/profile/change-password")
def change_password(old_password: str = Form(...), new_password: str = Form(...),
                    current_user: models.User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    if not pwd_context.verify(old_password, current_user.password):
        raise HTTPException(status_code=400, detail="Old password incorrect")
    current_user.password = pwd_context.hash(new_password)
    db.add(current_user)
    db.add(models.Activity(user_id=current_user.id, action="change_password"))
    db.commit()
    return {"msg": "Password changed"}


# ---------- ACTIVITIES ----------
@app.get("/api/activities")
def get_activities(limit: int = 100, db: Session = Depends(get_db)):
    q = db.query(models.Activity).order_by(models.Activity.timestamp.desc()).limit(limit).all()
    return [{"id": a.id, "user_id": a.user_id, "action": a.action, "timestamp": a.timestamp} for a in q]


# ---------- USERS / ONLINE ----------
@app.get("/api/users/online")
def users_online(db: Session = Depends(get_db)):
    q = db.query(models.User).filter(models.User.is_online == True).all()
    return [{"id": u.id, "email": u.email, "last_login": u.last_login} for u in q]


@app.get("/api/users/count")
def get_user_count(db: Session = Depends(get_db)):
    count = db.query(models.User).count()
    USERS_COUNT.set(count)
    return {"users_count": count}


# ---------- COMMENTS ----------
@app.post("/api/comments")
def add_comment(body: schemas.CommentCreate,
                current_user: models.User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    comment = models.Comment(user_id=current_user.id, content=body.content)
    db.add(comment)
    db.add(models.Activity(user_id=current_user.id, action="add_comment"))
    db.commit()
    COMMENT_COUNTER.inc()
    return {"msg": "Comment added", "id": comment.id}


@app.get("/api/comments")
def get_comments(limit: int = 50, db: Session = Depends(get_db)):
    q = db.query(models.Comment).order_by(models.Comment.timestamp.desc()).limit(limit).all()
    return [{"id": c.id, "user_id": c.user_id, "content": c.content, "timestamp": c.timestamp} for c in q]


# ---------- IOT SENSORS ----------
@app.post("/api/sensors")
def push_sensor(body: schemas.SensorData, db: Session = Depends(get_db)):
    sensor = models.SensorData(
        temperature=body.temperature,
        humidity=body.humidity,
        timestamp=datetime.utcnow()
    )
    db.add(sensor)
    db.commit()

    TEMP_GAUGE.set(body.temperature)
    HUM_GAUGE.set(body.humidity)
    return {"msg": "Sensor data stored"}


@app.get("/api/sensors")
def get_sensors(limit: int = 50, db: Session = Depends(get_db)):
    q = db.query(models.SensorData).order_by(models.SensorData.timestamp.desc()).limit(limit).all()
    return [{"id": s.id, "temperature": s.temperature, "humidity": s.humidity, "timestamp": s.timestamp} for s in q]


# ---------- REPORTS ----------
@app.get("/api/reports/summary")
def report_summary(db: Session = Depends(get_db)):
    user_count = db.query(models.User).count()
    comments_count = db.query(models.Comment).count()
    sensors_count = db.query(models.SensorData).count()
    return {
        "users": user_count,
        "comments": comments_count,
        "sensor_records": sensors_count
    }

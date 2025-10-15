# backend/app.py

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import shutil, os
from datetime import datetime

from database import get_db, init_db
from models import Base, User, Sensor, Activity, Comment, Setting
from auth import get_password_hash, verify_password, create_access_token, get_current_user

# ============================
# Prometheus
# ============================
from prometheus_fastapi_instrumentator import Instrumentator

# ============================
# App FastAPI
# ============================
app = FastAPI(title="IoT Monitoring API")
Instrumentator().instrument(app).expose(app)
print("✅ Prometheus /metrics exposé")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus


# Création des tables
@app.on_event("startup")
def startup():
    init_db()
    print("✅ Base de données initialisée et tables créées")

# ============================
# Auth Pydantic
# ============================
class RegisterRequest(BaseModel):
    email: str
    password: str
    firstname: str
    lastname: str

class LoginRequest(BaseModel):
    email: str
    password: str

# ============================
# Routes Auth
# ============================
@app.post("/api/register")
def register(user: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    hashed_password = get_password_hash(user.password)

    
    new_user = User(
        email=user.email,
        password=hashed_password,
        firstname=user.firstname,
        lastname=user.lastname,
        created_at=datetime.utcnow()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "Utilisateur créé", "id": new_user.id}

@app.post("/api/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Email ou mot de passe invalide")

    token = create_access_token({"sub": user.email})
    return {"message": "Connexion réussie", "token": token}

# ============================
# Routes Profile
# ============================
@app.get("/api/profile")
def get_profile(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "firstname": current_user.firstname,
        "lastname": current_user.lastname,
        "email": current_user.email,
        "profile_pic": current_user.profile_pic,
        "created_at": current_user.created_at
    }

@app.put("/api/profile")
def update_profile(
    firstname: Optional[str] = None,
    lastname: Optional[str] = None,
    email: Optional[str] = None,
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if firstname: current_user.firstname = firstname
    if lastname: current_user.lastname = lastname
    if email: current_user.email = email

    if file:
        file_path = f"uploads/{file.filename}"
        os.makedirs("uploads", exist_ok=True)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        current_user.profile_pic = file_path

    db.commit()
    db.refresh(current_user)
    return {"message": "Profil mis à jour"}

@app.post("/api/profile/change-password")
def change_password(
    old_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(old_password, current_user.password):
        raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect")
    current_user.password = hash_password(new_password)
    db.commit()
    return {"message": "Mot de passe changé"}

# ============================
# Routes Sensors
# ============================
@app.get("/api/sensors")
def get_sensors(db: Session = Depends(get_db)):
    sensors = db.query(Sensor).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "location": s.location,
            "online": s.online,
            "temperature": s.temperature,
            "humidity": s.humidity,
            "timestamp": s.timestamp,
            "lat": s.lat,
            "lng": s.lng
        } for s in sensors
    ]

@app.post("/api/sensors")
def push_sensor(
    name: str,
    location: str,
    temperature: float,
    humidity: float,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    db: Session = Depends(get_db)
):
    sensor = Sensor(
        name=name,
        location=location,
        temperature=temperature,
        humidity=humidity,
        timestamp=datetime.utcnow(),
        lat=lat,
        lng=lng,
        online=True
    )
    db.add(sensor)
    db.commit()
    db.refresh(sensor)
    return sensor

# ============================
# Routes Reports
# ============================
@app.get("/api/reports/export/{type}")
def export_report(type: str):
    if type not in ["pdf", "excel"]:
        raise HTTPException(status_code=400, detail="Type non supporté")
    return {"message": f"Export {type} généré"}

@app.get("/api/reports/summary")
def report_summary(db: Session = Depends(get_db)):
    total_sensors = db.query(Sensor).count()
    total_users = db.query(User).count()
    return {"total_sensors": total_sensors, "total_users": total_users}

# ============================
# Routes History / Activities
# ============================
@app.get("/api/history")
def get_activities(db: Session = Depends(get_db)):
    activities = db.query(Activity).order_by(Activity.timestamp.desc()).all()
    return [{"id": a.id, "action": a.action, "timestamp": a.timestamp} for a in activities]

# ============================
# Routes Comments
# ============================
@app.get("/api/comments")
def get_comments(db: Session = Depends(get_db)):
    comments = db.query(Comment).order_by(Comment.timestamp.desc()).all()
    return [{"id": c.id, "content": c.content, "timestamp": c.timestamp} for c in comments]

@app.post("/api/comments")
def add_comment(content: str, db: Session = Depends(get_db)):
    comment = Comment(content=content, timestamp=datetime.utcnow())
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return {"id": comment.id, "content": comment.content, "timestamp": comment.timestamp}

# ============================
# Routes Settings
# ============================
@app.get("/api/settings")
def get_settings():
    return {"lang": "fr", "theme": "light", "unit": "C"}

@app.put("/api/settings")
def update_settings(settings: dict):
    return {"message": "Paramètres mis à jour", "settings": settings}

# ============================
# Dashboard Users
# ============================
@app.get("/api/users/count")
def get_user_count(db: Session = Depends(get_db)):
    count = db.query(User).count()
    return {"users_count": count}

@app.get("/api/users/online")
def get_users_online(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.last_login.desc()).limit(5).all()
    return [{"id": u.id, "email": u.email, "last_login": u.last_login} for u in users]

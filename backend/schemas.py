from datetime import datetime
from pydantic import BaseModel, EmailStr
from typing import Optional

# ---------- AUTH ----------
class RegisterRequest(BaseModel):
    firstname: str
    lastname: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str  # ajouté pour correspondre à app.py

# ---------- PROFILE ----------
class ProfileOut(BaseModel):
    id: int
    email: EmailStr
    firstname: str
    lastname: str
    profile_pic: Optional[str]
    registered_at: datetime
    last_login: Optional[datetime]
    is_online: Optional[bool] = False

    class Config:
        orm_mode = True

# ---------- COMMENTS ----------
class CommentCreate(BaseModel):
    content: str

# ---------- SENSOR DATA ----------
class SensorData(BaseModel):
    temperature: float
    humidity: float

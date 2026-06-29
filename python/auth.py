from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from sqlalchemy import text
from dependencies import get_current_user
import uuid
import os
from database import get_db

# Security Config
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-super-secret-jwt-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter(prefix="/auth", tags=["auth"])

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: Optional[str] = None
    role: str = "employee"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ResetPassword(BaseModel):
    token: str
    new_password: str

class ForgotPassword(BaseModel):
    email: EmailStr

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate, db: Session = Depends(get_db)):
    try:
        # Check if user exists
        existing_user = db.execute(text('SELECT id FROM "User" WHERE email = :email'), {"email": user.email}).fetchone()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        hashed_password = get_password_hash(user.password)
        user_id = str(uuid.uuid4())
        
        # Insert user within transaction
        db.execute(
            text('''
                INSERT INTO "User" (id, email, password, "firstName", "lastName", role, "createdAt", "updatedAt") 
                VALUES (:id, :email, :password, :first_name, :last_name, CAST(:role AS "Role"), NOW(), NOW())
            '''),
            {
                "id": user_id, 
                "email": user.email, 
                "password": hashed_password, 
                "first_name": user.first_name, 
                "last_name": user.last_name,
                "role": user.role
            }
        )
        db.commit()
        return {"message": "User registered successfully", "user_id": user_id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database transaction failed: {str(e)}")

@router.post("/login", response_model=Token)
async def login_user(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.execute(text('SELECT id, password, role FROM "User" WHERE email = :email'), {"email": user.email}).fetchone()
    if not db_user or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user.id, "role": db_user.role}, expires_delta=access_token_expires
    )
    
    refresh_token_expires = timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_token = create_access_token(
        data={"sub": db_user.id, "type": "refresh"}, expires_delta=refresh_token_expires
    )
    
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}

@router.get("/me")
async def read_users_me(current_user = Depends(get_current_user)):
    return {"id": current_user.id, "email": current_user.email, "role": current_user.role}

@router.post("/logout")
async def logout_user():
    # In a fully stateless JWT system, logout is handled client-side by deleting the token.
    # To implement server-side logout, we'd add the token to a blocklist in the database.
    return {"message": "Successfully logged out on server (Client must delete token)"}

@router.post("/forgot-password")
async def forgot_password(req: ForgotPassword, db: Session = Depends(get_db)):
    user = db.execute(text('SELECT id FROM "User" WHERE email = :email'), {"email": req.email}).fetchone()
    if not user:
        # Prevent email enumeration attacks by returning success even if not found
        return {"message": "If that email is in our system, a reset link has been sent."}
    
    reset_token = str(uuid.uuid4())
    expiry = datetime.utcnow() + timedelta(hours=1)
    db.execute(text('UPDATE "User" SET "resetToken" = :token, "resetTokenExpiry" = :expiry WHERE id = :id'),
               {"token": reset_token, "expiry": expiry, "id": user.id})
    db.commit()
    
    # In production, send an actual email here.
    return {"message": "If that email is in our system, a reset link has been sent.", "debug_reset_token": reset_token}

@router.post("/reset-password")
async def reset_password(req: ResetPassword, db: Session = Depends(get_db)):
    user = db.execute(text('SELECT id FROM "User" WHERE "resetToken" = :token AND "resetTokenExpiry" > NOW()'),
                      {"token": req.token}).fetchone()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    
    hashed_password = get_password_hash(req.new_password)
    db.execute(text('UPDATE "User" SET password = :password, "resetToken" = NULL, "resetTokenExpiry" = NULL WHERE id = :id'),
               {"password": hashed_password, "id": user.id})
    db.commit()
    
    return {"message": "Password has been reset successfully"}

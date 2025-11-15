from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import timedelta
import secrets
import datetime
from pydantic import BaseModel

from .database import engine, Base
from . import models, crud, auth, email_utils
from .deps import get_db, get_current_user
from .schemas import Token, UserCreate, UserOut

# ✅ Import all routers
from .routers import catalog, purchases, sales, reports, inventory

# -------------------------------------
# Database Setup
# -------------------------------------
Base.metadata.create_all(bind=engine)

# -------------------------------------
# FastAPI App Init
# -------------------------------------
app = FastAPI(title="Retail Shop Management API")

# -------------------------------------
# CORS (for React frontend)
# -------------------------------------
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------
# Root route
# -------------------------------------
@app.get("/")
def root():
    return {"message": "Retail Shop Management System Backend is running 🚀"}


# -------------------------------------
# Login endpoint (get token)
# -------------------------------------
@app.post("/api/token", response_model=Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = crud.get_user_by_email(db, form_data.username)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    access_token_expires = timedelta(minutes=60 * 24)
    token = auth.create_access_token(
        {"user_id": user.id, "role": user.role.name},
        expires_delta=access_token_expires
    )

    # Record login if staff
    if user.role.name == "staff":
        db.execute(
            text("""
                INSERT INTO staff_logins (user_id, login_time, session_token)
                VALUES (:uid, :lt, :st)
            """),
            {"uid": user.id, "lt": datetime.datetime.utcnow(), "st": token}
        )
        db.commit()

    return {"access_token": token, "token_type": "bearer"}


@app.post("/api/staff-login")
def staff_login(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name != "staff":
        raise HTTPException(status_code=403, detail="Only staff can log in here")

    db.execute(
        text("""
            INSERT INTO staff_logins (user_id, login_time, session_token)
            VALUES (:uid, :lt, NULL)
        """),
        {"uid": current_user.id, "lt": datetime.datetime.utcnow()}
    )
    db.commit()
    return {"detail": "login recorded"}

# -------------------------------------
# Create new user (owner/manager only)
# -------------------------------------
@app.post("/api/users", response_model=UserOut)
def create_user(
    user_in: UserCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    if user_in.role == "owner":
        raise HTTPException(status_code=403, detail="Cannot create owner")

    temp_password = secrets.token_urlsafe(8)
    existing = crud.get_user_by_email(db, user_in.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already in use")

    new_user = crud.create_user(
        db, user_in.name, user_in.email, temp_password, user_in.role
    )

    try:
        email_utils.send_credentials_email(new_user.email, new_user.name, temp_password)
    except Exception as e:
        print("⚠️ Failed to send email:", e)

    return {
        "id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role.name
    }


# -------------------------------------
# Delete user
# -------------------------------------
@app.delete("/api/users/{user_id}")
def delete_user(
    user_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    success = crud.delete_user(db, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")

    return {"detail": "deleted"}


# -------------------------------------
# Staff: Get their own attendance
# -------------------------------------
@app.get("/api/attendance/me")
def get_my_attendance(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name != "staff":
        raise HTTPException(status_code=403, detail="Only staff can view this endpoint")

    rows = db.execute(
        text("""
            SELECT id, date, first_login, last_logout, total_seconds
            FROM attendance
            WHERE user_id = :uid
            ORDER BY date DESC
            LIMIT 30
        """),
        {"uid": current_user.id}
    )
    return [dict(r._mapping) for r in rows]


# -------------------------------------
# Manager/Owner: View ALL staff attendance
# -------------------------------------
@app.get("/api/attendance/all")
def get_all_attendance(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    rows = db.execute(text("""
        SELECT 
            a.id,
            a.date,
            a.first_login,
            a.last_logout,
            a.total_seconds,
            u.name AS staff_name,
            u.email AS staff_email
        FROM attendance a
        JOIN users u ON a.user_id = u.id
        ORDER BY a.date DESC
        LIMIT 200
    """))
    return [dict(r._mapping) for r in rows]


# -------------------------------------
# Manager/Owner: View attendance of specific staff
# -------------------------------------
@app.get("/api/attendance/{staff_id}")
def get_attendance_staff(
    staff_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    rows = db.execute(text("""
        SELECT id, date, first_login, last_logout, total_seconds
        FROM attendance
        WHERE user_id = :uid
        ORDER BY date DESC
        LIMIT 100
    """), {"uid": staff_id})

    return [dict(r._mapping) for r in rows]


# -------------------------------------
# Logout endpoint
# -------------------------------------
@app.post("/api/logout")
def logout(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name == "staff":
        db.execute(
            text("""
                INSERT INTO staff_logouts (user_id, logout_time)
                VALUES (:uid, :lt)
            """),
            {"uid": current_user.id, "lt": datetime.datetime.utcnow()}
        )
        db.commit()
    return {"detail": "logged out"}


# -------------------------------------
# List all users (owner/manager only)
# -------------------------------------
@app.get("/api/users_list")
def list_users(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    query = text("""
        SELECT u.id, u.name, u.email, r.name AS role
        FROM users u
        JOIN roles r ON u.role_id = r.id
        ORDER BY u.created_at DESC
    """)
    rows = db.execute(query).mappings().all()
    return [dict(r) for r in rows]


# -------------------------------------
# Change Password
# -------------------------------------
class ChangePasswordIn(BaseModel):
    old_password: str
    new_password: str

@app.post("/api/me/change-password")
def change_password(
    payload: ChangePasswordIn,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not auth.verify_password(payload.old_password, current_user.password_hash):
        raise HTTPException(400, "Old password incorrect")
    current_user.password_hash = auth.get_password_hash(payload.new_password)
    db.commit()
    return {"detail": "password updated"}


# -------------------------------------
# Include Routers
# -------------------------------------
app.include_router(catalog.router)
app.include_router(purchases.router)
app.include_router(sales.router)
app.include_router(reports.router)
app.include_router(inventory.router)   # ✅ New route for stock reduction


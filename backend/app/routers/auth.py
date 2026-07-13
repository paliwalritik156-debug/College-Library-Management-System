from fastapi import APIRouter, Depends, HTTPException, status
from app.models.schemas import StudentRegister, StudentLogin, LibrarianLogin
from app.auth.hash_handler import get_password_hash, verify_password
from app.auth.jwt_handler import create_access_token
from app.database import db_config
from app.middleware.auth import get_current_user
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/student/register")
async def register_student(student: StudentRegister):
    if not len(student.pin) == 4 or not student.pin.isdigit():
        return {"success": False, "message": "PIN must be exactly 4 digits"}

    existing = await db_config.db.students.find_one({
        "$or": [{"email": student.email}, {"uid": student.uid}]
    })
    
    if existing:
        return {"success": False, "message": "Student with this email or UID already exists"}

    hashed_pin = get_password_hash(student.pin)
    
    new_student = {
        "name": student.name,
        "uid": student.uid,
        "email": student.email,
        "phone": student.phone,
        "course": student.course,
        "stream": student.stream,
        "college": student.college,
        "pin": hashed_pin,
        "role": "student",
        "issuedBooks": [],
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db_config.db.students.insert_one(new_student)
    
    token = create_access_token(str(result.inserted_id), "student")
    
    return {
        "success": True,
        "data": {
            "_id": str(result.inserted_id),
            "name": student.name,
            "email": student.email,
            "uid": student.uid,
            "role": "student",
            "token": token
        }
    }

@router.post("/student/login")
async def login_student(creds: StudentLogin):
    student = await db_config.db.students.find_one({"uid": creds.uid})
    if student and verify_password(creds.pin, student["pin"]):
        token = create_access_token(str(student["_id"]), student.get("role", "student"))
        return {
            "success": True,
            "data": {
                "_id": str(student["_id"]),
                "name": student["name"],
                "email": student["email"],
                "uid": student["uid"],
                "course": student.get("course", ""),
                "stream": student.get("stream", ""),
                "college": student.get("college", ""),
                "role": student.get("role", "student"),
                "token": token
            }
        }
    return {"success": False, "message": "Invalid UID or PIN"}

@router.post("/librarian/register")
async def register_librarian():
    return {"success": False, "message": "Librarian registration is disabled."}

@router.post("/librarian/login")
async def login_librarian(creds: LibrarianLogin):
    admin = await db_config.db.admins.find_one({"email": creds.email})
    if admin and verify_password(creds.password, admin["password"]):
        token = create_access_token(str(admin["_id"]), admin.get("role", "librarian"))
        return {
            "success": True,
            "data": {
                "_id": str(admin["_id"]),
                "name": admin["name"],
                "email": admin["email"],
                "role": admin.get("role", "librarian"),
                "token": token
            }
        }
    return {"success": False, "message": "Invalid email or password"}

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user_copy = current_user.copy()
    if "pin" in user_copy:
        del user_copy["pin"]
    if "password" in user_copy:
        del user_copy["password"]
    return {"success": True, "data": user_copy}

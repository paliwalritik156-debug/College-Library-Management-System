from fastapi import APIRouter, Depends, Query
from app.middleware.auth import get_current_librarian
from app.database import db_config
from app.models.schemas import StudentRegister
from app.auth.hash_handler import get_password_hash
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/students", tags=["students"])

@router.post("/")
async def create_student(student: StudentRegister, current_librarian: dict = Depends(get_current_librarian)):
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
    new_student["_id"] = str(result.inserted_id)
    del new_student["pin"]
    
    return {"success": True, "data": new_student}

@router.get("/")
async def get_all_students(page: int = Query(1), limit: int = Query(20), search: str = None, current_librarian: dict = Depends(get_current_librarian)):
    skip = (page - 1) * limit
    query = {}
    if search:
        query = {
            "$or": [
                {"name": {"$regex": search, "$options": "i"}},
                {"uid": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]
        }

    total = await db_config.db.students.count_documents(query)
    students_cursor = db_config.db.students.find(query).sort("createdAt", -1).skip(skip).limit(limit)
    students = await students_cursor.to_list(length=limit)
    
    for s in students:
        s["_id"] = str(s["_id"])
        if "pin" in s:
            del s["pin"]
        
    return {
        "success": True,
        "data": students,
        "pagination": {
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit,
            "limit": limit
        }
    }

@router.get("/{id}")
async def get_student_by_id(id: str, current_librarian: dict = Depends(get_current_librarian)):
    student = await db_config.db.students.find_one({"_id": ObjectId(id)})
    if not student:
        return {"success": False, "message": "Student not found"}
        
    # Populate issuedBooks - simple implementation
    if "issuedBooks" in student and isinstance(student["issuedBooks"], list):
        issued_books = []
        for ib_id in student["issuedBooks"]:
            ib = await db_config.db.issuebooks.find_one({"_id": ib_id})
            if ib:
                ib["_id"] = str(ib["_id"])
                # Could populate book as well, but matching exact Node payload
                issued_books.append(ib)
        student["issuedBooks"] = issued_books

    student["_id"] = str(student["_id"])
    if "pin" in student:
        del student["pin"]
        
    return {"success": True, "data": student}

@router.put("/{id}")
async def update_student(id: str, student_data: dict, current_librarian: dict = Depends(get_current_librarian)):
    existing = await db_config.db.students.find_one({"_id": ObjectId(id)})
    if not existing:
        return {"success": False, "message": "Student not found"}
        
    update_data = student_data
    if "pin" in update_data and update_data["pin"]:
        if not len(update_data["pin"]) == 4 or not update_data["pin"].isdigit():
            return {"success": False, "message": "PIN must be exactly 4 digits"}
        update_data["pin"] = get_password_hash(update_data["pin"])
    elif "pin" in update_data:
        del update_data["pin"]

    update_data["updatedAt"] = datetime.utcnow()
    
    updated = await db_config.db.students.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": update_data},
        return_document=True
    )
    
    updated["_id"] = str(updated["_id"])
    if "pin" in updated:
        del updated["pin"]
        
    return {"success": True, "data": updated}

@router.delete("/{id}")
async def delete_student(id: str, current_librarian: dict = Depends(get_current_librarian)):
    student = await db_config.db.students.find_one({"_id": ObjectId(id)})
    if not student:
        return {"success": False, "message": "Student not found"}
        
    active_issues = await db_config.db.issuebooks.count_documents({
        "studentId": ObjectId(id),
        "status": {"$in": ["issued", "overdue", "return requested"]}
    })
    
    if active_issues > 0:
        return {"success": False, "message": "Cannot delete student with active issues."}
        
    await db_config.db.students.delete_one({"_id": ObjectId(id)})
    return {"success": True, "message": "Student deleted successfully"}

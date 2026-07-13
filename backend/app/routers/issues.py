from fastapi import APIRouter, Depends, Query
from app.middleware.auth import get_current_user
from app.database import db_config
from app.utils.fine_calculator import calculate_due_date, calculate_fine, determine_status
from app.models.schemas import IssueBookRequest, ReturnBookRequest
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/issues", tags=["issues"])

async def populate_issue(issue):
    if not issue:
        return issue
        
    issue["_id"] = str(issue["_id"])
    issue["studentId"] = str(issue["studentId"])
    issue["bookId"] = str(issue["bookId"])
    
    student = await db_config.db.students.find_one({"_id": ObjectId(issue["studentId"])})
    if student:
        issue["studentId"] = {
            "_id": str(student["_id"]),
            "name": student.get("name"),
            "uid": student.get("uid"),
            "email": student.get("email")
        }
        
    book = await db_config.db.books.find_one({"_id": ObjectId(issue["bookId"])})
    if book:
        issue["bookId"] = {
            "_id": str(book["_id"]),
            "title": book.get("title"),
            "author": book.get("author"),
            "isbn": book.get("isbn"),
            "coverImage": book.get("coverImage")
        }
        
    return issue

@router.post("/")
async def issue_book(req: IssueBookRequest, current_user: dict = Depends(get_current_user)):
    # Validate student
    student = await db_config.db.students.find_one({"_id": ObjectId(req.studentId)})
    if not student:
        return {"success": False, "message": "Student not found"}

    # Validate book
    book = await db_config.db.books.find_one({"_id": ObjectId(req.bookId)})
    if not book:
        return {"success": False, "message": "Book not found"}

    # Check availability
    if book.get("availableCopies", 0) <= 0:
        return {"success": False, "message": "No copies available for this book"}

    # Prevent issuing same book twice to same student
    already_issued = await db_config.db.issuebooks.find_one({
        "studentId": ObjectId(req.studentId),
        "bookId": ObjectId(req.bookId),
        "status": {"$in": ["issued", "overdue"]}
    })
    
    if already_issued:
        return {"success": False, "message": "This book is already issued to this student"}

    issue_date_obj = req.issueDate if req.issueDate else datetime.utcnow()
    due_date = calculate_due_date(issue_date_obj)

    new_issue = {
        "studentId": ObjectId(req.studentId),
        "bookId": ObjectId(req.bookId),
        "issueDate": issue_date_obj,
        "dueDate": due_date,
        "returnDate": None,
        "status": "issued",
        "fine": 0,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db_config.db.issuebooks.insert_one(new_issue)
    
    # Decrement available copies
    await db_config.db.books.update_one(
        {"_id": ObjectId(req.bookId)},
        {"$inc": {"availableCopies": -1}}
    )
    
    # Add issue to student record
    await db_config.db.students.update_one(
        {"_id": ObjectId(req.studentId)},
        {"$push": {"issuedBooks": result.inserted_id}}
    )
    
    issue_record = await db_config.db.issuebooks.find_one({"_id": result.inserted_id})
    populated = await populate_issue(issue_record)
    
    return {"success": True, "message": "Book issued successfully", "data": populated}

@router.put("/return/{id}")
async def return_book(id: str, req: ReturnBookRequest = None, current_user: dict = Depends(get_current_user)):
    issue = await db_config.db.issuebooks.find_one({"_id": ObjectId(id)})
    if not issue:
        return {"success": False, "message": "Issue record not found"}

    if issue.get("status") == "returned":
        return {"success": False, "message": "This book has already been returned"}

    return_date = req.returnDate if req and req.returnDate else datetime.utcnow()
    fine = calculate_fine(issue["dueDate"], return_date)

    # Update issue record
    await db_config.db.issuebooks.update_one(
        {"_id": ObjectId(id)},
        {
            "$set": {
                "returnDate": return_date,
                "status": "returned",
                "fine": fine,
                "updatedAt": datetime.utcnow()
            }
        }
    )

    # Increment available copies
    await db_config.db.books.update_one(
        {"_id": ObjectId(issue["bookId"])},
        {"$inc": {"availableCopies": 1}}
    )

    # Remove issue from student record
    await db_config.db.students.update_one(
        {"_id": ObjectId(issue["studentId"])},
        {"$pull": {"issuedBooks": ObjectId(id)}}
    )

    updated_issue = await db_config.db.issuebooks.find_one({"_id": ObjectId(id)})
    populated = await populate_issue(updated_issue)

    msg = f"Book returned with fine of ₹{fine}" if fine > 0 else "Book returned successfully"
    return {"success": True, "data": populated, "fine": fine, "message": msg}

@router.get("/student/{student_id}")
async def get_issues_by_student(student_id: str, current_user: dict = Depends(get_current_user)):
    student = await db_config.db.students.find_one({"_id": ObjectId(student_id)})
    if not student:
        return {"success": False, "message": "Student not found"}

    issues_cursor = db_config.db.issuebooks.find({"studentId": ObjectId(student_id)}).sort("createdAt", -1)
    issues = await issues_cursor.to_list(length=1000)
    
    total_fine = 0
    formatted_issues = []
    
    for i in issues:
        populated = await populate_issue(i)
        if populated["status"] != "returned":
            populated["status"] = determine_status(populated["dueDate"], populated["status"])
            populated["fine"] = calculate_fine(populated["dueDate"])
        total_fine += populated.get("fine", 0)
        formatted_issues.append(populated)

    student["_id"] = str(student["_id"])
    if "pin" in student:
        del student["pin"]

    return {
        "success": True,
        "data": formatted_issues,
        "student": student,
        "totalFine": total_fine,
        "count": len(formatted_issues)
    }

@router.get("/")
async def get_all_issues(page: int = Query(1), limit: int = Query(20), status: str = None, current_user: dict = Depends(get_current_user)):
    skip = (page - 1) * limit
    filter = {}
    if status:
        filter["status"] = status

    total = await db_config.db.issuebooks.count_documents(filter)
    issues_cursor = db_config.db.issuebooks.find(filter).sort("createdAt", -1).skip(skip).limit(limit)
    issues = await issues_cursor.to_list(length=limit)
    
    formatted_issues = []
    for i in issues:
        populated = await populate_issue(i)
        if populated["status"] != "returned":
            populated["status"] = determine_status(populated["dueDate"], populated["status"])
            populated["fine"] = calculate_fine(populated["dueDate"])
        formatted_issues.append(populated)

    return {
        "success": True,
        "data": formatted_issues,
        "pagination": {
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit,
            "limit": limit
        }
    }

@router.get("/{id}")
async def get_issue_by_id(id: str, current_user: dict = Depends(get_current_user)):
    issue = await db_config.db.issuebooks.find_one({"_id": ObjectId(id)})
    if not issue:
        return {"success": False, "message": "Issue record not found"}
        
    populated = await populate_issue(issue)
    if populated["status"] != "returned":
        populated["status"] = determine_status(populated["dueDate"], populated["status"])
        populated["fine"] = calculate_fine(populated["dueDate"])

    return {"success": True, "data": populated}

from fastapi import APIRouter, Depends, Query
from app.middleware.auth import get_current_user, get_current_librarian
from app.database import db_config
from app.utils.fine_calculator import calculate_due_date
from app.models.schemas import CreateIssueRequest, ApproveIssueRequest, RejectIssueRequest
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/issue-requests", tags=["issue-requests"])

async def populate_req(req):
    if not req: return req
    req["_id"] = str(req["_id"])
    req["studentId"] = str(req["studentId"])
    req["bookId"] = str(req["bookId"])
    if req.get("issueBookId"):
        req["issueBookId"] = str(req["issueBookId"])
        
    student = await db_config.db.students.find_one({"_id": ObjectId(req["studentId"])})
    if student:
        req["studentId"] = {
            "_id": str(student["_id"]),
            "name": student.get("name"),
            "uid": student.get("uid"),
            "email": student.get("email")
        }
        
    book = await db_config.db.books.find_one({"_id": ObjectId(req["bookId"])})
    if book:
        req["bookId"] = {
            "_id": str(book["_id"]),
            "title": book.get("title"),
            "author": book.get("author"),
            "isbn": book.get("isbn"),
            "coverImage": book.get("coverImage"),
            "availableCopies": book.get("availableCopies", 0)
        }
    return req

@router.post("/")
async def create_issue_request(req_data: CreateIssueRequest, current_user: dict = Depends(get_current_user)):
    # Validate book
    book = await db_config.db.books.find_one({"_id": ObjectId(req_data.bookId)})
    if not book:
        return {"success": False, "message": "Book not found"}

    if book.get("availableCopies", 0) <= 0:
        return {"success": False, "message": "No copies available for this book currently."}

    # Check existing request
    existing_req = await db_config.db.issuerequests.find_one({
        "studentId": ObjectId(current_user["_id"]),
        "bookId": ObjectId(req_data.bookId),
        "status": "pending"
    })
    
    if existing_req:
        return {"success": False, "message": "You already have a pending request for this book"}

    # Check if already issued
    already_issued = await db_config.db.issuebooks.find_one({
        "studentId": ObjectId(current_user["_id"]),
        "bookId": ObjectId(req_data.bookId),
        "status": {"$in": ["issued", "overdue"]}
    })
    
    if already_issued:
        return {"success": False, "message": "You already have this book issued"}

    new_req = {
        "studentId": ObjectId(current_user["_id"]),
        "bookId": ObjectId(req_data.bookId),
        "remarks": req_data.remarks,
        "status": "pending",
        "requestDate": datetime.utcnow(),
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db_config.db.issuerequests.insert_one(new_req)
    req_record = await db_config.db.issuerequests.find_one({"_id": result.inserted_id})
    populated = await populate_req(req_record)
    
    return {"success": True, "message": "Issue request submitted successfully", "data": populated}

@router.get("/student/{student_id}")
async def get_student_issue_requests(student_id: str, current_user: dict = Depends(get_current_user)):
    cursor = db_config.db.issuerequests.find({"studentId": ObjectId(student_id)}).sort("createdAt", -1)
    reqs = await cursor.to_list(length=1000)
    
    formatted = []
    for r in reqs:
        formatted.append(await populate_req(r))
        
    return {"success": True, "data": formatted, "count": len(formatted)}

@router.get("/")
async def get_all_issue_requests(page: int = Query(1), limit: int = Query(20), status: str = None, current_librarian: dict = Depends(get_current_librarian)):
    skip = (page - 1) * limit
    filter = {}
    if status:
        filter["status"] = status

    total = await db_config.db.issuerequests.count_documents(filter)
    cursor = db_config.db.issuerequests.find(filter).sort("createdAt", -1).skip(skip).limit(limit)
    reqs = await cursor.to_list(length=limit)
    
    formatted = []
    for r in reqs:
        formatted.append(await populate_req(r))

    return {
        "success": True,
        "data": formatted,
        "pagination": {
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit,
            "limit": limit
        }
    }

@router.put("/approve/{id}")
async def approve_issue_request(id: str, current_librarian: dict = Depends(get_current_librarian)):
    req = await db_config.db.issuerequests.find_one({"_id": ObjectId(id)})
    if not req:
        return {"success": False, "message": "Request not found"}
        
    if req.get("status") != "pending":
        return {"success": False, "message": f"Request is already {req.get('status')}"}

    book = await db_config.db.books.find_one({"_id": req["bookId"]})
    if not book or book.get("availableCopies", 0) <= 0:
        return {"success": False, "message": "Book not available for issuing"}

    issue_date = datetime.utcnow()
    due_date = calculate_due_date(issue_date)

    new_issue = {
        "studentId": req["studentId"],
        "bookId": req["bookId"],
        "issueDate": issue_date,
        "dueDate": due_date,
        "returnDate": None,
        "status": "issued",
        "fine": 0,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    issue_result = await db_config.db.issuebooks.insert_one(new_issue)
    
    # Update request
    await db_config.db.issuerequests.update_one(
        {"_id": ObjectId(id)},
        {"$set": {
            "status": "approved", 
            "issueBookId": issue_result.inserted_id,
            "updatedAt": datetime.utcnow()
        }}
    )
    
    # Decrement available copies
    await db_config.db.books.update_one(
        {"_id": req["bookId"]},
        {"$inc": {"availableCopies": -1}}
    )
    
    # Add issue to student record
    await db_config.db.students.update_one(
        {"_id": req["studentId"]},
        {"$push": {"issuedBooks": issue_result.inserted_id}}
    )

    updated_req = await db_config.db.issuerequests.find_one({"_id": ObjectId(id)})
    populated = await populate_req(updated_req)
    
    return {"success": True, "message": "Issue request approved successfully", "data": populated}

@router.put("/reject/{id}")
async def reject_issue_request(id: str, current_librarian: dict = Depends(get_current_librarian)):
    req = await db_config.db.issuerequests.find_one({"_id": ObjectId(id)})
    if not req:
        return {"success": False, "message": "Request not found"}
        
    if req.get("status") != "pending":
        return {"success": False, "message": f"Request is already {req.get('status')}"}
        
    await db_config.db.issuerequests.update_one(
        {"_id": ObjectId(id)},
        {"$set": {
            "status": "rejected", 
            "updatedAt": datetime.utcnow()
        }}
    )
    
    updated_req = await db_config.db.issuerequests.find_one({"_id": ObjectId(id)})
    populated = await populate_req(updated_req)
    
    return {"success": True, "message": "Issue request rejected", "data": populated}

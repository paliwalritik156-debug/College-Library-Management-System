from fastapi import APIRouter, Depends, Query
from app.middleware.auth import get_current_user, get_current_librarian
from app.database import db_config
from app.utils.fine_calculator import calculate_fine
from app.models.schemas import CreateReturnRequest
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/return-requests", tags=["return-requests"])

async def populate_req(req):
    if not req: return req
    req["_id"] = str(req["_id"])
    req["studentId"] = str(req["studentId"])
    req["bookId"] = str(req["bookId"])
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
            "coverImage": book.get("coverImage")
        }
    return req

@router.post("/")
async def create_return_request(req_data: CreateReturnRequest, current_user: dict = Depends(get_current_user)):
    issue = await db_config.db.issuebooks.find_one({"_id": ObjectId(req_data.issueBookId)})
    if not issue:
        return {"success": False, "message": "Issue record not found"}
        
    if issue.get("studentId") != ObjectId(current_user["_id"]):
        return {"success": False, "message": "Not authorized to return this book"}
        
    if issue.get("status") in ["return requested", "returned"]:
        return {"success": False, "message": f"Book is already {issue.get('status')}"}
        
    # Check existing pending request
    existing_req = await db_config.db.returnrequests.find_one({
        "issueBookId": ObjectId(req_data.issueBookId),
        "status": "pending"
    })
    
    if existing_req:
        return {"success": False, "message": "Return request already exists for this issue"}

    # Calculate tentative fine
    fine = calculate_fine(issue["dueDate"], datetime.utcnow())

    new_req = {
        "studentId": ObjectId(current_user["_id"]),
        "bookId": issue["bookId"],
        "issueBookId": ObjectId(req_data.issueBookId),
        "remarks": req_data.remarks,
        "status": "pending",
        "fine": fine,
        "requestDate": datetime.utcnow(),
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db_config.db.returnrequests.insert_one(new_req)
    
    # Update issue status
    await db_config.db.issuebooks.update_one(
        {"_id": ObjectId(req_data.issueBookId)},
        {"$set": {"status": "return requested"}}
    )
    
    req_record = await db_config.db.returnrequests.find_one({"_id": result.inserted_id})
    populated = await populate_req(req_record)
    
    return {"success": True, "message": "Return request submitted successfully", "data": populated}

@router.get("/student/{student_id}")
async def get_student_return_requests(student_id: str, current_user: dict = Depends(get_current_user)):
    cursor = db_config.db.returnrequests.find({"studentId": ObjectId(student_id)}).sort("createdAt", -1)
    reqs = await cursor.to_list(length=1000)
    
    formatted = []
    for r in reqs:
        formatted.append(await populate_req(r))
        
    return {"success": True, "data": formatted, "count": len(formatted)}

@router.get("/")
async def get_all_return_requests(page: int = Query(1), limit: int = Query(20), status: str = None, current_librarian: dict = Depends(get_current_librarian)):
    skip = (page - 1) * limit
    filter = {}
    if status:
        filter["status"] = status

    total = await db_config.db.returnrequests.count_documents(filter)
    cursor = db_config.db.returnrequests.find(filter).sort("createdAt", -1).skip(skip).limit(limit)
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

@router.put("/confirm/{id}")
async def confirm_return_request(id: str, current_librarian: dict = Depends(get_current_librarian)):
    req = await db_config.db.returnrequests.find_one({"_id": ObjectId(id)})
    if not req:
        return {"success": False, "message": "Return request not found"}
        
    if req.get("status") != "pending":
        return {"success": False, "message": f"Request is already {req.get('status')}"}

    issue = await db_config.db.issuebooks.find_one({"_id": req["issueBookId"]})
    if not issue:
        return {"success": False, "message": "Original issue record not found"}

    return_date = datetime.utcnow()
    fine = calculate_fine(issue["dueDate"], return_date)

    # Update issue record
    await db_config.db.issuebooks.update_one(
        {"_id": req["issueBookId"]},
        {
            "$set": {
                "returnDate": return_date,
                "status": "returned",
                "fine": fine,
                "updatedAt": datetime.utcnow()
            }
        }
    )
    
    # Update request
    await db_config.db.returnrequests.update_one(
        {"_id": ObjectId(id)},
        {"$set": {
            "status": "confirmed",
            "fine": fine,
            "updatedAt": datetime.utcnow()
        }}
    )
    
    # Increment available copies
    await db_config.db.books.update_one(
        {"_id": req["bookId"]},
        {"$inc": {"availableCopies": 1}}
    )
    
    # Remove issue from student record
    await db_config.db.students.update_one(
        {"_id": req["studentId"]},
        {"$pull": {"issuedBooks": req["issueBookId"]}}
    )

    updated_req = await db_config.db.returnrequests.find_one({"_id": ObjectId(id)})
    populated = await populate_req(updated_req)
    
    msg = f"Return confirmed with fine of ₹{fine}" if fine > 0 else "Return confirmed successfully"
    return {"success": True, "message": msg, "data": populated}

@router.put("/reject/{id}")
async def reject_return_request(id: str, current_librarian: dict = Depends(get_current_librarian)):
    req = await db_config.db.returnrequests.find_one({"_id": ObjectId(id)})
    if not req:
        return {"success": False, "message": "Return request not found"}
        
    if req.get("status") != "pending":
        return {"success": False, "message": f"Request is already {req.get('status')}"}
        
    await db_config.db.returnrequests.update_one(
        {"_id": ObjectId(id)},
        {"$set": {
            "status": "rejected", 
            "updatedAt": datetime.utcnow()
        }}
    )
    
    # Revert issue status to overdue/issued
    issue = await db_config.db.issuebooks.find_one({"_id": req["issueBookId"]})
    if issue:
        # Determine proper status
        from app.utils.fine_calculator import determine_status
        new_status = determine_status(issue["dueDate"], "issued")
        await db_config.db.issuebooks.update_one(
            {"_id": req["issueBookId"]},
            {"$set": {"status": new_status, "updatedAt": datetime.utcnow()}}
        )
    
    updated_req = await db_config.db.returnrequests.find_one({"_id": ObjectId(id)})
    populated = await populate_req(updated_req)
    
    return {"success": True, "message": "Return request rejected", "data": populated}

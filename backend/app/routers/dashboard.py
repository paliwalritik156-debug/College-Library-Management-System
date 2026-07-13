from fastapi import APIRouter, Depends
from app.middleware.auth import get_current_user, get_current_librarian
from app.database import db_config
from app.utils.fine_calculator import calculate_fine, determine_status
from bson import ObjectId

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/librarian")
async def get_librarian_dashboard(current_librarian: dict = Depends(get_current_librarian)):
    total_books_cursor = db_config.db.books.aggregate([
        {"$group": {"_id": None, "total": {"$sum": "$totalCopies"}}}
    ])
    total_books_res = await total_books_cursor.to_list(length=1)
    total_books = total_books_res[0]["total"] if total_books_res else 0
    
    total_students = await db_config.db.students.count_documents({})
    
    # Active issues (issued + overdue + return requested)
    active_issues_count = await db_config.db.issuebooks.count_documents({
        "status": {"$in": ["issued", "overdue", "return requested"]}
    })
    
    # Calculate revenue (returned books with fine > 0)
    revenue_cursor = db_config.db.issuebooks.aggregate([
        {"$match": {"status": "returned", "fine": {"$gt": 0}}},
        {"$group": {"_id": None, "total": {"$sum": "$fine"}}}
    ])
    revenue_res = await revenue_cursor.to_list(length=1)
    revenue = revenue_res[0]["total"] if revenue_res else 0

    pending_issues = await db_config.db.issuerequests.count_documents({"status": "pending"})
    pending_returns = await db_config.db.returnrequests.count_documents({"status": "pending"})
    overdue_books = await db_config.db.issuebooks.count_documents({"status": "overdue"})

    # Dynamic overdue update logic - mimicking Node.js exactly
    active_issues = await db_config.db.issuebooks.find({
        "status": {"$in": ["issued", "overdue", "return requested"]}
    }).to_list(length=1000)
    
    actual_overdue_count = 0
    for issue in active_issues:
        current_status = issue.get("status")
        new_status = determine_status(issue["dueDate"], current_status)
        if new_status == "overdue":
            actual_overdue_count += 1
            if current_status != "overdue":
                await db_config.db.issuebooks.update_one(
                    {"_id": issue["_id"]},
                    {"$set": {"status": "overdue"}}
                )

    return {
        "success": True,
        "data": {
            "totalBooks": total_books,
            "totalStudents": total_students,
            "activeIssues": active_issues_count,
            "revenue": revenue,
            "pendingIssues": pending_issues,
            "pendingReturns": pending_returns,
            "overdueBooks": actual_overdue_count
        }
    }

@router.get("/student/{student_id}")
async def get_student_dashboard(student_id: str, current_user: dict = Depends(get_current_user)):
    student_obj_id = ObjectId(student_id)
    
    active_issues = await db_config.db.issuebooks.count_documents({
        "studentId": student_obj_id,
        "status": {"$in": ["issued", "overdue", "return requested"]}
    })
    
    pending_requests = await db_config.db.issuerequests.count_documents({
        "studentId": student_obj_id,
        "status": "pending"
    })
    
    returned_issues_cursor = db_config.db.issuebooks.aggregate([
        {"$match": {"studentId": student_obj_id, "status": "returned"}},
        {"$group": {"_id": None, "totalFine": {"$sum": "$fine"}}}
    ])
    returned_res = await returned_issues_cursor.to_list(length=1)
    paid_fines = returned_res[0]["totalFine"] if returned_res else 0
    
    # Calculate pending fines
    active_issues_docs = await db_config.db.issuebooks.find({
        "studentId": student_obj_id,
        "status": {"$in": ["issued", "overdue", "return requested"]}
    }).to_list(length=1000)
    
    pending_fines = 0
    for issue in active_issues_docs:
        pending_fines += calculate_fine(issue["dueDate"])

    return {
        "success": True,
        "data": {
            "activeIssues": active_issues,
            "pendingRequests": pending_requests,
            "totalFines": pending_fines + paid_fines,
            "pendingFines": pending_fines
        }
    }

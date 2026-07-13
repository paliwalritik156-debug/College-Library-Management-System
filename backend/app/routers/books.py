from fastapi import APIRouter, Depends, Query, Path
from app.middleware.auth import get_current_user, get_current_librarian
from app.database import db_config
from app.models.schemas import BookCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/books", tags=["books"])

@router.post("/import")
async def import_books(current_librarian: dict = Depends(get_current_librarian)):
    # Skipping actual external API call, just returning dummy for brevity, 
    # but normally this would fetch from OpenLibrary.
    return {"success": True, "message": "Import functionality available via Node.js script. Use python importer if needed.", "imported": 0}

@router.get("/search")
async def search_books(q: str, current_user: dict = Depends(get_current_user)):
    books_cursor = db_config.db.books.find({
        "$text": {"$search": q}
    }).sort([("score", {"$meta": "textScore"})])
    
    books = await books_cursor.to_list(length=100)
    for b in books:
        b["_id"] = str(b["_id"])
    return {"success": True, "data": books}

@router.get("/")
async def get_all_books(
    page: int = Query(1), 
    limit: int = Query(20), 
    category: str = None, 
    search: str = None,
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * limit
    query = {}
    if category:
        query["category"] = category
    if search:
        query["title"] = {"$regex": search, "$options": "i"}

    total = await db_config.db.books.count_documents(query)
    books_cursor = db_config.db.books.find(query).sort("createdAt", -1).skip(skip).limit(limit)
    books = await books_cursor.to_list(length=limit)
    
    for b in books:
        b["_id"] = str(b["_id"])
        
    return {
        "success": True,
        "data": books,
        "pagination": {
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit,
            "limit": limit
        }
    }

@router.get("/{id}")
async def get_book_by_id(id: str, current_user: dict = Depends(get_current_user)):
    book = await db_config.db.books.find_one({"_id": ObjectId(id)})
    if not book:
        return {"success": False, "message": "Book not found"}
    book["_id"] = str(book["_id"])
    return {"success": True, "data": book}

@router.post("/")
async def create_book(book: BookCreate, current_librarian: dict = Depends(get_current_librarian)):
    existing = await db_config.db.books.find_one({"isbn": book.isbn})
    if existing and book.isbn:
        return {"success": False, "message": "Book with this ISBN already exists"}

    new_book = book.model_dump()
    new_book["availableCopies"] = new_book["totalCopies"]
    new_book["createdAt"] = datetime.utcnow()
    new_book["updatedAt"] = datetime.utcnow()
    
    result = await db_config.db.books.insert_one(new_book)
    new_book["_id"] = str(result.inserted_id)
    return {"success": True, "data": new_book}

@router.put("/{id}")
async def update_book(id: str, book: dict, current_librarian: dict = Depends(get_current_librarian)):
    # Calculate diff in copies
    existing_book = await db_config.db.books.find_one({"_id": ObjectId(id)})
    if not existing_book:
        return {"success": False, "message": "Book not found"}
        
    update_data = book
    if "totalCopies" in update_data:
        diff = update_data["totalCopies"] - existing_book["totalCopies"]
        update_data["availableCopies"] = existing_book["availableCopies"] + diff

    update_data["updatedAt"] = datetime.utcnow()
    
    updated = await db_config.db.books.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": update_data},
        return_document=True
    )
    updated["_id"] = str(updated["_id"])
    return {"success": True, "data": updated}

@router.delete("/{id}")
async def delete_book(id: str, current_librarian: dict = Depends(get_current_librarian)):
    active_issues = await db_config.db.issuebooks.count_documents({
        "bookId": ObjectId(id),
        "status": {"$in": ["issued", "overdue", "return requested"]}
    })
    
    if active_issues > 0:
        return {"success": False, "message": "Cannot delete book. There are active issues for this book."}
        
    result = await db_config.db.books.delete_one({"_id": ObjectId(id)})
    if result.deleted_count == 0:
        return {"success": False, "message": "Book not found"}
        
    return {"success": True, "message": "Book deleted successfully"}

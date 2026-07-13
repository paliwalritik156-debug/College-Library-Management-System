from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.database import connect_db, close_db
from app.auth.hash_handler import get_password_hash

# Routers
from app.routers.auth import router as auth_router
from app.routers.books import router as books_router
from app.routers.students import router as students_router
from app.routers.issues import router as issues_router
from app.routers.issue_requests import router as issue_requests_router
from app.routers.return_requests import router as return_requests_router
from app.routers.dashboard import router as dashboard_router

app = FastAPI(title="Library Management API")

# Setup CORS
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_client():
    connect_db()
    from app.database import db_config
    
    # Sync Indexes (Text index for books)
    try:
        await db_config.db.books.drop_index("title_text_author_text_category_text")
    except:
        pass
    
    await db_config.db.books.create_index(
        [("title", "text"), ("author", "text"), ("category", "text")],
        default_language="english",
        language_override="dummy"
    )
    
    # Create Default Admin
    admin_exists = await db_config.db.admins.find_one({"email": "admin@library.com"})
    if not admin_exists:
        from datetime import datetime
        hashed_pw = get_password_hash("Admin@123")
        await db_config.db.admins.insert_one({
            "name": "Library Admin",
            "email": "admin@library.com",
            "password": hashed_pw,
            "role": "librarian",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        })
        print("✅ Default librarian created (admin@library.com / Admin@123)")
    else:
        print("✅ Default librarian already exists")

@app.on_event("shutdown")
async def shutdown_db_client():
    close_db()

@app.get("/api/health")
async def health_check():
    from datetime import datetime
    return {
        "success": True,
        "message": "📚 College Library Management System API is running (FastAPI)",
        "timestamp": datetime.utcnow().isoformat(),
        "environment": "development"
    }

# Include routers
app.include_router(auth_router)
app.include_router(books_router)
app.include_router(students_router)
app.include_router(issues_router)
app.include_router(issue_requests_router)
app.include_router(return_requests_router)
app.include_router(dashboard_router)

# Custom Exception Handler to match Node.js responses
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Depending on exception type, this can be fine-tuned.
    # For now, mimicking Node.js generic error response.
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": str(exc)}
    )

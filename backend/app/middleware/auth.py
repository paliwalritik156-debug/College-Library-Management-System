from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.auth.jwt_handler import decode_access_token
from app.database import db_config
from bson import ObjectId

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/student/login", auto_error=False)

async def get_current_user(token: str = Depends(oauth2_scheme)):
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authorized, no token")
    
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authorized, token failed")
    
    user_id = payload.get("id")
    role = payload.get("role")
    
    if role == "student":
        user = await db_config.db.students.find_one({"_id": ObjectId(user_id)})
    elif role == "librarian":
        user = await db_config.db.admins.find_one({"_id": ObjectId(user_id)})
    else:
        user = None
        
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        
    # Convert _id to string
    user["_id"] = str(user["_id"])
    return user

async def get_current_librarian(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "librarian":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized as librarian")
    return current_user

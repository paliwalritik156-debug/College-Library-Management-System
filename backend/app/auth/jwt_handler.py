import time
from jose import jwt
from app.config import settings

def create_access_token(user_id: str, role: str) -> str:
    payload = {
        "id": user_id,
        "role": role,
        "exp": time.time() + (settings.JWT_EXPIRE_DAYS * 24 * 60 * 60)
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")

def decode_access_token(token: str) -> dict:
    try:
        decoded_token = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        return decoded_token if decoded_token["exp"] >= time.time() else None
    except:
        return None

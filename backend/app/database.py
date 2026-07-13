from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_config = Database()

def connect_db():
    print("Connecting to MongoDB...")
    db_config.client = AsyncIOMotorClient(settings.MONGODB_URI)
    db_config.db = db_config.client.get_database()
    print("Connected to MongoDB!")

def close_db():
    print("Closing MongoDB connection...")
    if db_config.client:
        db_config.client.close()

from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from datetime import datetime
from pydantic.functional_validators import BeforeValidator
from typing_extensions import Annotated

# Helper to map MongoDB ObjectId to string
PyObjectId = Annotated[str, BeforeValidator(str)]

class MongoBaseModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None
    
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class StudentRegister(BaseModel):
    name: str
    uid: str
    email: EmailStr
    phone: str
    course: str
    stream: str
    college: str
    pin: str

class StudentLogin(BaseModel):
    uid: str
    pin: str

class LibrarianLogin(BaseModel):
    email: EmailStr
    password: str

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    publisher: Optional[str] = "Unknown"
    publishYear: Optional[int] = None
    category: Optional[str] = "General"
    language: Optional[str] = "English"
    coverImage: Optional[str] = ""
    description: Optional[str] = ""
    totalCopies: int = 1

class IssueBookRequest(BaseModel):
    studentId: str
    bookId: str
    issueDate: Optional[datetime] = None

class ReturnBookRequest(BaseModel):
    returnDate: Optional[datetime] = None

class CreateIssueRequest(BaseModel):
    bookId: str
    remarks: Optional[str] = ""

class CreateReturnRequest(BaseModel):
    issueBookId: str
    remarks: Optional[str] = ""

class ApproveIssueRequest(BaseModel):
    pass # No body needed for approve, just params

class RejectIssueRequest(BaseModel):
    pass

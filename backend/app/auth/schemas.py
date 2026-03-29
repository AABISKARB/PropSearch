from pydantic import BaseModel, EmailStr
from uuid import UUID
from typing import Optional

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    phone: Optional[str] = None
    agency_name: Optional[str] = None
    avatar_url: Optional[str] = None

class AgentPublic(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    phone: Optional[str]
    agency_name: Optional[str]
    avatar_url: Optional[str]
    is_admin: bool
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: UUID
    is_admin: bool
    exp: int

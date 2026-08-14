from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: str
    email: str
    role: str
    tenant_id: str
    tenant_name: str

    model_config = {"from_attributes": True}


class TokenPayload(BaseModel):
    sub: str
    email: str
    role: str
    tenant_id: str
    tenant_name: str
    exp: int

from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, StringConstraints


def _fits_bcrypt(password: str) -> str:
    if len(password.encode()) > 72:  # bcrypt silently ignores anything longer
        raise ValueError("Password must be at most 72 bytes")
    return password


class UserCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    email: EmailStr
    password: Annotated[str, Field(min_length=8), AfterValidator(_fits_bcrypt)]


class LoginRequest(BaseModel):
    email: str
    password: Annotated[str, AfterValidator(_fits_bcrypt)]


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    is_admin: bool


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

from sqlalchemy.exc import IntegrityError

from app.core.exceptions import EmailAlreadyRegisteredError, InvalidCredentialsError
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate


class AuthService:
    def __init__(self, users: UserRepository):
        self.users = users

    def register(self, data: UserCreate) -> User:
        email = data.email.lower()
        if self.users.get_by_email(email):
            raise EmailAlreadyRegisteredError()
        user = User(name=data.name, email=email, hashed_password=hash_password(data.password))
        try:
            return self.users.add(user)
        except IntegrityError:  # a simultaneous request registered the same email first
            self.users.db.rollback()
            raise EmailAlreadyRegisteredError()

    def login(self, email: str, password: str) -> str:
        user = self.users.get_by_email(email.strip().lower())
        # Same error for both cases, so the response does not reveal which emails exist.
        if user is None or not verify_password(password, user.hashed_password):
            raise InvalidCredentialsError()
        return create_access_token(str(user.id))

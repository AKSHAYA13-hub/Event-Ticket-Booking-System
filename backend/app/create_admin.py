"""Create (or promote) an admin account:  python -m app.create_admin

Registration never grants admin rights, so this is the only way to get them.
"""
from getpass import getpass

from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate
from app.services.auth_service import AuthService


def create_admin(db: Session, name: str, email: str, password: str) -> User:
    users = UserRepository(db)
    user = users.get_by_email(email.strip().lower())
    if user is None:
        user = AuthService(users).register(UserCreate(name=name, email=email, password=password))
    user.is_admin = True
    db.commit()
    return user


def main() -> None:
    Base.metadata.create_all(bind=engine)
    name = input("Admin name: ")
    email = input("Admin email: ")
    password = getpass("Admin password (8+ characters, not shown): ")
    with SessionLocal() as db:
        print(f"{create_admin(db, name, email, password).email} is now an admin.")


if __name__ == "__main__":
    main()

from app.core.exceptions import EmailAlreadyRegisteredError, InvalidCredentialsError

from app.core.security import create_access_token, hash_password, verify_password

def login(self, email: str, password: str) -> str:
    user = self.users.get_by_email(email.lower())

    if user is None or not verify_password(password, user.hashed_password):
        raise InvalidCredentialsError()

    return create_access_token(str(user.id))

class AuthService:

    def __init__(self, users):
        self.users = users

    def register(self, email, password):
        # Your existing registration code
        pass

    def login(self, email: str, password: str) -> str:
        user = self.users.get_by_email(email.lower())

        if user is None or not verify_password(password, user.hashed_password):
            raise InvalidCredentialsError()

        return create_access_token(str(user.id))
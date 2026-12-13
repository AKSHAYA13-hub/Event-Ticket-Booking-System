"""Business-rule errors. Each carries the HTTP status that main.py responds with."""


class DomainError(Exception):
    status_code = 400
    message = "Request could not be completed"

    def __init__(self, message: str | None = None):
        super().__init__(message or self.message)
        self.message = message or self.message


class NotFoundError(DomainError):
    status_code = 404
    message = "Not found"


class ConflictError(DomainError):
    status_code = 409


class ForbiddenError(DomainError):
    status_code = 403
    message = "You are not allowed to do this"


class EmailAlreadyRegisteredError(ConflictError):
    message = "Email already registered"


class InvalidCredentialsError(DomainError):
    status_code = 401
    message = "Invalid email or password"

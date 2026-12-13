class EmailAlreadyRegisteredError(Exception):
    """Raised when registering with an email that already exists."""


class InvalidCredentialsError(Exception):
    """Raised when email or password is wrong at login."""
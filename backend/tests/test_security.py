from app.core.security import hash_password, verify_password


def test_hash_is_not_the_plain_password():
    assert hash_password("password123") != "password123"


def test_verify_password_accepts_correct_and_rejects_wrong():
    hashed = hash_password("password123")

    assert verify_password("password123", hashed) is True
    assert verify_password("nope", hashed) is False
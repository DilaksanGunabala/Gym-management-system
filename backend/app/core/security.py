"""
Security utilities - Password hashing and JWT token handling
"""
import secrets
import string
from datetime import datetime, timedelta
from typing import Any, Union, Optional
import bcrypt
from jose import jwt
from app.core.config import settings


def create_access_token(
    subject: Union[str, Any], expires_delta: Optional[timedelta] = None
) -> str:
    """
    Create JWT access token
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against a hash
    """
    # Convert strings to bytes for bcrypt
    if isinstance(plain_password, str):
        plain_password = plain_password.encode('utf-8')
    if isinstance(hashed_password, str):
        hashed_password = hashed_password.encode('utf-8')

    return bcrypt.checkpw(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Hash a password using bcrypt
    """
    # Convert password to bytes
    if isinstance(password, str):
        password = password.encode('utf-8')

    # Generate salt and hash password
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password, salt)

    # Return as string
    return hashed.decode('utf-8')


def generate_random_password(length: int = 12) -> str:
    """
    Generate a secure random password
    """
    # Include uppercase, lowercase, digits, and special characters
    alphabet = string.ascii_letters + string.digits + "!@#$%&*"

    # Ensure at least one of each type
    password = [
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.digits),
        secrets.choice("!@#$%&*"),
    ]

    # Fill the rest randomly
    password += [secrets.choice(alphabet) for _ in range(length - 4)]

    # Shuffle to avoid predictable positions
    secrets.SystemRandom().shuffle(password)

    return ''.join(password)

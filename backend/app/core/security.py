from datetime import datetime , timedelta , timezone

import jwt
from pwdlib import PasswordHash


from app.core.config import settings

password_hasher = PasswordHash.recommended()

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


def hash_password(password: str)->str:
    return password_hasher.hash(password)

def verify_password(plain_password: str, hashed_password: str)->bool:
    return password_hasher.verify(plain_password,hashed_password)

def create_access_token(data: dict)-> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp":expire})
    
    return jwt.encode(to_encode,settings.SECRET_KEY,algorithm=ALGORITHM)


def decode_access_token(token: str) ->dict:
    return jwt.decode(token,settings.SECRET_KEY,algorithms=[ALGORITHM])
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base, sessionmaker
import os
from dotenv import load_dotenv

Base = declarative_base()

load_dotenv()

def get_db_url():
    url = os.getenv("DATABASE_URL")
    if not url:
        print("DEBUG: DATABASE_URL not found, falling back to SQLite")
        return "sqlite+aiosqlite:///./sql_app.db"
    print(f"DEBUG: Using DATABASE_URL: {url.split('@')[-1]}") # Mask password
    return url

engine = create_async_engine(get_db_url(), echo=True)

SessionLocal = async_sessionmaker(autoflush=False, class_=AsyncSession, bind=engine, expire_on_commit=False) 

async def get_db():
    async with SessionLocal() as db:
        yield db

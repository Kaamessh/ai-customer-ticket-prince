from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

# Add the project root (User folder) to sys.path
# main.py is in User/backend/app/
# dirname = User/backend/app
# .. = User/backend
# ../.. = User
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

# Load .env explicitly
from dotenv import load_dotenv
env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../..", ".env"))
load_dotenv(env_path)

from backend.app.api import initialize_endpoints
from backend.app.database.core import Base, engine
from backend.app.entities.conversation import Conversation

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="AI Customer Ticket", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

initialize_endpoints(app)

@app.get("/")
async def root():
    return {"message": "Welcome to the AI Customer Ticket API!"}

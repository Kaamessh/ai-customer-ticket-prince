from fastapi import FastAPI
from backend.app.user.controller import user_router
from backend.app.routers.chat import chat_router, ticket_router

def initialize_endpoints(app: FastAPI):
    app.include_router(user_router)
    app.include_router(chat_router)
    app.include_router(ticket_router)

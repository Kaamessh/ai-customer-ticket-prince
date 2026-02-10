# Agent Module

This module provides the Agent Portal for the Ticketing System.
It functionality mirrors the User module but adds agent-specific capabilities (view all tickets, update status, reply).

## Structure
- `backend/`: FastAPI backend (runs on port 8001)
- `frontend/`: React frontend (runs on port 5174)

## Setup

1. **Install Dependencies** (if not already installed for User):
   The backend uses the same environment as User. Ensure you have the dependencies from `User/pyproject.toml`.

2. **Database Migration**:
   The Agent module adds a `role` column to the `user` table.
   Run the seed script to update the DB and create a default agent:
   ```bash
   python seed_agent.py
   ```
   *Default Login:* `agent@example.com` / `agent123`

## Running the Backend
From the `Agent/` directory:
```bash
# Ensure you are in the virtual environment (User/.venv or similar)
uvicorn backend.main:app --reload --port 8001
```

## Running the Frontend
From the `Agent/frontend/` directory:
```bash
npm install
npm run dev
```
Access the Agent Portal at `http://localhost:5174`.

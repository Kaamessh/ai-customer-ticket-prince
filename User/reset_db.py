import asyncio
from sqlalchemy import text
from backend.app.database.core import engine

async def reset_ticket_table():
    async with engine.begin() as conn:
        print("Dropping ticket table and enums...")
        await conn.execute(text("DROP TABLE IF EXISTS ticket CASCADE;"))
        await conn.execute(text("DROP TYPE IF EXISTS ticket_status CASCADE;"))
        await conn.execute(text("DROP TYPE IF EXISTS ticket_status_enum CASCADE;"))
        print("Ticket table and types dropped.")

if __name__ == "__main__":
    asyncio.run(reset_ticket_table())

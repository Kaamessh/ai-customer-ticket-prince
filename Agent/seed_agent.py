
import asyncio
import sys
import os
from sqlalchemy import text
import bcrypt

# Add User path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../User")))

# Import engine from User module
from backend.app.database.core import engine

async def seed_agent():
    async with engine.begin() as conn:
        print("Checking for 'role' column in 'user' table...")
        try:
            # Attempt to create type. Ignore if exists.
            # Note: 'CREATE TYPE IF NOT EXISTS' is not supported in older Postgres but okay here to try-except.
            await conn.execute(text("DO $$ BEGIN CREATE TYPE user_role_enum AS ENUM ('USER', 'AGENT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;"))
        except Exception as e:
            print(f"Type check warning: {e}")
            
        try:
            # Attempt to add column
            await conn.execute(text("ALTER TABLE \"user\" ADD COLUMN IF NOT EXISTS role user_role_enum DEFAULT 'USER';"))
            print("Accessing 'role' column...")
        except Exception as e:
            print(f"Column operation warning: {e}")

        # Insert Agent
        print("Creating default Agent account...")
        # Use bcrypt directly to avoid passlib incompatibility with bcrypt >= 4.0.1
        hashed_pw = bcrypt.hashpw(b"agent123", bcrypt.gensalt()).decode('utf-8')
        
        # Check if agent exists
        result = await conn.execute(text("SELECT email FROM \"user\" WHERE email = 'agent@example.com'"))
        if result.first():
             print("Agent 'agent@example.com' already exists.")
             # Update role just in case
             await conn.execute(text("UPDATE \"user\" SET role = 'AGENT' WHERE email = 'agent@example.com'"))
        else:
            try:
                await conn.execute(
                    text("""
                    INSERT INTO "user" (id, name, email, password, phone, role)
                    VALUES (gen_random_uuid(), 'Agent Smith', 'agent@example.com', :pw, '555-0199', 'AGENT')
                    """),
                    {"pw": hashed_pw}
                )
                print("Agent 'agent@example.com' / 'agent123' created.")
            except Exception as e:
                print(f"Could not create agent: {e}")

if __name__ == "__main__":
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(seed_agent())

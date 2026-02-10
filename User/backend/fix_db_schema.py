
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
import os
from dotenv import load_dotenv

# Load env correctly
env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.env"))
load_dotenv(env_path)
DATABASE_URL = os.getenv("DATABASE_URL")

async def fix_schema():
    print(f"Connecting to {DATABASE_URL}")
    engine = create_async_engine(DATABASE_URL)
    
    async with engine.begin() as conn:
        print("Altering 'ticket' table columns to VARCHAR...")
        try:
            # 1. Alter status
            await conn.execute(text("ALTER TABLE ticket ALTER COLUMN status TYPE VARCHAR USING status::text"))
            print(" - Altered 'status' to VARCHAR")
            
            # 2. Alter priority (likely needed too)
            await conn.execute(text("ALTER TABLE ticket ALTER COLUMN priority TYPE VARCHAR USING priority::text"))
            print(" - Altered 'priority' to VARCHAR")
            
            # 3. Drop old types (optional, but clean)
            try:
                await conn.execute(text("DROP TYPE IF EXISTS ticket_status_enum"))
                await conn.execute(text("DROP TYPE IF EXISTS ticket_priority_enum"))
                # Also try default naming if different
                await conn.execute(text("DROP TYPE IF EXISTS status"))
                await conn.execute(text("DROP TYPE IF EXISTS priority"))
                print(" - Dropped old Enum types")
            except Exception as e:
                print(f" - Warning dropping types: {e}")

        except Exception as e:
            print(f"Error executing schema change: {e}")
            
    await engine.dispose()
    print("Done.")

if __name__ == "__main__":
    if asyncio.get_event_loop_policy().__class__.__name__ == 'WindowsProactorEventLoopPolicy':
       pass 
    else:
       asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(fix_schema())

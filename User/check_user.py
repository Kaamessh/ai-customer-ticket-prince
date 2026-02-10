
import sys
import os
import asyncio
from sqlalchemy import select

# Add current directory to path
sys.path.append(os.getcwd())

from backend.app.database.core import SessionLocal
from backend.app.entities.user import User, UserRole
# Import hash_password to manually update password if needed
from backend.app.user.service import hash_password, create_user
from backend.app.user.models import UserCreate

async def check_user(email: str):
    print(f"Checking user {email}...")
    async with SessionLocal() as db:
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        
        target_password = "123456" 
        
        if user:
            print(f"User found: {user.email}")
            print(f"Current Role: {user.role}")
            
            # Always update password to be sure
            print(f"Resetting password to '{target_password}'...")
            user.password = hash_password(target_password)
            
            # Ensure role is AGENT
            if user.role != UserRole.AGENT:
                print("Updating user role to AGENT...")
                user.role = UserRole.AGENT
            
            await db.commit()
            print("User updated successfully.")
        else:
            print(f"User {email} not found. Creating...")
            
            user_create = UserCreate(
                email=email,
                password=target_password,
                name="Ad Agent",
                phone="1234567890"
            )
            
            new_user = await create_user(db, user_create)
            
            # create_user doesn't set role to AGENT by default (likely CUSTOMER)
            # So we update it
            if new_user.role != UserRole.AGENT:
                new_user.role = UserRole.AGENT
                await db.commit()
            
            print(f"User {email} created with role AGENT and password '{target_password}'.")

if __name__ == "__main__":
    email = "ad@gmail.com"
    if len(sys.argv) > 1:
        email = sys.argv[1]
    
    # helper for windows asyncio event loop policy
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
        
    asyncio.run(check_user(email))


import asyncio
import aiohttp
import json

URL = "http://localhost:8002/ai/chat"

async def reproduce_error():
    print("Sending CONFIRM to chat endpoint...")
    async with aiohttp.ClientSession() as session:
        # 1. Simulate a history that triggers the "CONFIRM" logic
        # Ideally, we need a conversation ID, or just simulate a fresh confirm?
        # The logic in chat.py checks:
        # if not response_data:
        #    draft_json = extract_json_block(last_ai_msg)
        #    if draft_json ... status=="NEW":
        #       if user_input == "CONFIRM":
        
        # So we need to feed it a history where the LAST message is from AI and contains the JSON block.
        
        history = [
            {"role": "user", "content": "I have an issue"},
            {"role": "assistant", "content": 'Please review the ticket details.\n```json\n{ "ticket_id": "TEST-123", "issue": "Test Issue", "category": "Test", "status": "NEW" }\n```'}
        ]
        
        payload = {
            "message": "CONFIRM",
            "history": history,
            # "conversation_id": "some-id" # Optional
        }
        
        try:
            async with session.post(URL, json=payload) as resp:
                print(f"Status: {resp.status}")
                text = await resp.text()
                print(f"Response: {text}")
        except Exception as e:
            print(f"Request failed: {e}")

if __name__ == "__main__":
    if asyncio.get_event_loop_policy().__class__.__name__ == 'WindowsProactorEventLoopPolicy':
       pass # Default on py3.10+ win
    else:
       asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
       
    asyncio.run(reproduce_error())

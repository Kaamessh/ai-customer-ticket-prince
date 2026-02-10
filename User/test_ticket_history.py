
import urllib.request
import urllib.parse
import json
import uuid

BASE_URL = "http://127.0.0.1:8000"

def login():
    url = f"{BASE_URL}/users/token"
    # Using ad@gmail.com which should have tickets if the user made them? 
    # Or create a new one and MAKE a ticket.
    # To reliably test, we should create a ticket first.
    # But creating a ticket requires the chat flow... which I modified.
    # So if I run the chat flow and say "yes" to "Raise ticket", I get a ticket.
    # Then I check history.
    
    data = urllib.parse.urlencode({
        "username": "ad@gmail.com",
        "password": "123456"
    }).encode("utf-8")
    
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/x-www-form-urlencoded")
    
    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                print("Login successful")
                return json.loads(response.read().decode("utf-8"))["access_token"]
    except Exception as e:
        print(f"Login failed: {e}")
        return None

def create_ticket(token):
    print("\n--- Creating a Ticket via Chat ---")
    url = f"{BASE_URL}/ai/chat"
    
    # 1. User says something
    messages = [{"role": "user", "content": "My laptop is broken"}]
    data = json.dumps({"message": "My laptop is broken", "history": []}).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req) as response:
        print("Msg 1 Sent")

    # 2. Assistant says "Would you like to raise a support ticket?" (mocked flow)
    # Actually, RAG might not say that unless it's in the prompt.
    # But wait, my code checks `last_ai_msg`.
    # I need to force the AI to say that, or just MOCK the history in the request to TRICK the backend state machine.
    
    # Send "Yes" with fake history
    fake_history = [
        {"role": "user", "content": "My laptop is broken"},
        {"role": "assistant", "content": "Would you like to raise a support ticket?"}
    ]
    data = json.dumps({"message": "Yes", "history": fake_history}).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Authorization", f"Bearer {token}")
    
    draft_response = ""
    with urllib.request.urlopen(req) as response:
        res = json.loads(response.read().decode("utf-8"))
        print("Draft Generated")
        draft_response = res["response"]

    # 3. Confirm
    fake_history.append({"role": "user", "content": "Yes"})
    fake_history.append({"role": "assistant", "content": draft_response})
    
    data = json.dumps({"message": "CONFIRM", "history": fake_history}).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Authorization", f"Bearer {token}")
    
    with urllib.request.urlopen(req) as response:
         res = json.loads(response.read().decode("utf-8"))
         print("Ticket Confirmation:", res["response"])

def test_history(token):
    print("\n--- Testing History Fetch (Ticket Check) ---")
    url = f"{BASE_URL}/ai/history"
    req = urllib.request.Request(url, method="GET")
    req.add_header("Authorization", f"Bearer {token}")
    
    try:
        with urllib.request.urlopen(req) as response:
            history = json.loads(response.read().decode("utf-8"))
            print(f"Found {len(history)} items")
            found_ticket = False
            for h in history:
                print(f" - {h['type']}: {h['title']}")
                if h['type'] == 'ticket':
                    found_ticket = True
            
            if found_ticket:
                print("SUCCESS: Found tickets in history")
            else:
                print("WARNING: No tickets found (did create_ticket work?)")
    except Exception as e:
        print(f"Get History failed: {e}")

if __name__ == "__main__":
    token = login()
    if token:
        create_ticket(token)
        test_history(token)

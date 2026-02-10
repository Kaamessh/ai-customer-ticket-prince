
import urllib.request
import urllib.parse
import json

BASE_URL = "http://127.0.0.1:8000"

def login():
    url = f"{BASE_URL}/users/token"
    # Use the user we created earlier or a known one
    # Assuming 'ad@gmail.com' / '123456' exists from Agent setup, or create new.
    # Actually, User app login uses /users/token.
    # Let's use the one from test_user_register.py if we knew the email.
    # Or just use ad@gmail.com if it's in User DB.
    # check_user.py created ad@gmail.com in User DB? 
    # Yes, check_user.py was for User DB.
    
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

def test_chat_flow(token):
    print("\n--- Testing Chat Flow ---")
    
    # 1. Send Message (New Conversation)
    url = f"{BASE_URL}/ai/chat"
    data = json.dumps({
        "message": "My laptop screen is flickering",
        "history": []
    }).encode("utf-8")
    
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Authorization", f"Bearer {token}")
    
    conversation_id = None
    try:
        with urllib.request.urlopen(req) as response:
            res_json = json.loads(response.read().decode("utf-8"))
            print("Chat Response:", res_json)
            conversation_id = res_json.get("conversation_id")
            if conversation_id:
                print(f"Created Conversation ID: {conversation_id}")
            else:
                print("FAILED: No conversation_id returned")
    except Exception as e:
        print(f"Chat failed: {e}")
        return

    if not conversation_id:
        return

    # 2. Get History
    print("\n--- Testing Get History ---")
    url = f"{BASE_URL}/ai/history"
    req = urllib.request.Request(url, method="GET")
    req.add_header("Authorization", f"Bearer {token}")
    
    try:
        with urllib.request.urlopen(req) as response:
            history = json.loads(response.read().decode("utf-8"))
            print(f"Found {len(history)} conversations")
            found = False
            for h in history:
                if h["id"] == conversation_id:
                    print(f"Verified conversation in history: {h['title']}")
                    found = True
                    break
            if not found:
                print("FAILED: Conversation not found in history list")
    except Exception as e:
        print(f"Get History failed: {e}")

    # 3. Get Specific Conversation
    print("\n--- Testing Get Conversation ---")
    url = f"{BASE_URL}/ai/history/{conversation_id}"
    req = urllib.request.Request(url, method="GET")
    req.add_header("Authorization", f"Bearer {token}")
    
    try:
        with urllib.request.urlopen(req) as response:
            details = json.loads(response.read().decode("utf-8"))
            print(f"Retrieved conversation: {details['title']}")
            print(f"Messages count: {len(details['messages'])}")
            if len(details['messages']) >= 2:
                print("Verified messages persisted (User + Assistant)")
            else:
                print("FAILED: Messages not persisted correctly")
    except Exception as e:
        print(f"Get Conversation failed: {e}")

if __name__ == "__main__":
    token = login()
    if token:
        test_chat_flow(token)

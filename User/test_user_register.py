
import urllib.request
import urllib.parse
import json
import random
import string

def test_register():
    url = "http://127.0.0.1:8000/users/register"
    
    # Random email to avoid unique constraint collisions
    rand_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=6))
    email = f"user_{rand_str}@example.com"
    
    data = json.dumps({
        "name": "Test User",
        "email": email,
        "password": "password123", # > 6 chars matching frontend check
        "phone": "1234567890"
    }).encode("utf-8")
    
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    
    print(f"Testing registration for {email} at {url}...")
    
    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                print("Registration successful!")
                print(response.read().decode("utf-8"))
            else:
                print(f"Registration failed with status {response.status}")
                print(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        print(f"Registration failed with error {e.code}")
        print(e.read().decode("utf-8"))
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_register()

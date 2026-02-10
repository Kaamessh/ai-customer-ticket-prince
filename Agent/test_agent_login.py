
import urllib.request
import urllib.parse
import json

def test_login():
    url = "http://127.0.0.1:8001/agent/login"
    
    # OAuth2PasswordRequestForm expects x-www-form-urlencoded
    data = urllib.parse.urlencode({
        "username": "abcd@gmail.com",
        "password": "password123" # assuming this is the pwd
    }).encode('utf-8')
    
    req = urllib.request.Request(
        url, 
        data=data,
        headers={'Content-Type': 'application/x-www-form-urlencoded'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            print("Successfully logged in!")
            print(f"Token: {res_data.get('access_token')[:20]}...")
    except Exception as e:
        print(f"Login failed: {e}")
        if hasattr(e, 'read'):
            print(f"Error detail: {e.read().decode('utf-8')}")

if __name__ == "__main__":
    test_login()

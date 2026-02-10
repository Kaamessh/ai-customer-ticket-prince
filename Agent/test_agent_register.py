
import urllib.request
import urllib.parse
import json

def test_register():
    url = "http://127.0.0.1:8001/agent/register"
    data = {
        "name": "Test Agent",
        "email": "testagent@gmail.com",
        "password": "password123",
        "phone": "1234567890"
    }
    
    req = urllib.request.Request(
        url, 
        data=json.dumps(data).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            print("Successfully registered agent!")
            print(f"Token: {res_data.get('access_token')[:20]}...")
    except Exception as e:
        print(f"Registration failed: {e}")
        if hasattr(e, 'read'):
            print(f"Error detail: {e.read().decode('utf-8')}")

if __name__ == "__main__":
    test_register()

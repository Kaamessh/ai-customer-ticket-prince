
import urllib.request
import urllib.parse
import json

def test_login():
    url = "http://localhost:8001/agent/login"
    data = urllib.parse.urlencode({
        "username": "ad@gmail.com",
        "password": "123456"
    }).encode("utf-8")
    
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/x-www-form-urlencoded")
    
    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                print("Login successful!")
                print(response.read().decode("utf-8"))
            else:
                print(f"Login failed with status {response.status}")
                print(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        print(f"Login failed with error {e.code}")
        print(e.read().decode("utf-8"))
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_login()

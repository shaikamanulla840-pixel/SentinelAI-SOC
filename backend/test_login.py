import requests

url = "http://127.0.0.1:8000/api/v1/auth/login"

payload = {
    "email": "admin@sentinelai.com",
    "password": "SentinelAI@123",
}

response = requests.post(url, json=payload)

print("STATUS:", response.status_code)
print("RESPONSE:", response.text)
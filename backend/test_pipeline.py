import requests

BASE_URL = "http://127.0.0.1:8000"

login_response = requests.post(
    f"{BASE_URL}/api/v1/auth/login",
    json={
        "email": "admin@sentinelai.com",
        "password": "SentinelAI@123",
    },
)

print("LOGIN STATUS:", login_response.status_code)

token = login_response.json()["access_token"]

response = requests.get(
    f"{BASE_URL}/api/v1/dashboard/pipeline",
    headers={
        "Authorization": f"Bearer {token}"
    },
)

print("PIPELINE STATUS:", response.status_code)
print("PIPELINE RESPONSE:", response.text)

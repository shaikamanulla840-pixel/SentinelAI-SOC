import requests

BASE_URL = "http://127.0.0.1:8000"

login_payload = {
    "email": "admin@sentinelai.com",
    "password": "SentinelAI@123",
}

login_response = requests.post(
    f"{BASE_URL}/api/v1/auth/login",
    json=login_payload,
)

print("LOGIN STATUS:", login_response.status_code)

if login_response.status_code != 200:
    print("LOGIN RESPONSE:", login_response.text)
    raise SystemExit

token = login_response.json()["access_token"]

heatmap_response = requests.get(
    f"{BASE_URL}/api/v1/dashboard/activity-heatmap",
    headers={
        "Authorization": f"Bearer {token}"
    },
)

print("HEATMAP STATUS:", heatmap_response.status_code)
print("HEATMAP RESPONSE:", heatmap_response.text)
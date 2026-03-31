import requests
import json

try:
    url = 'http://localhost:8000/api/ai/chat'
    payload = {'business_id': 'test', 'query': 'Hi, provide 1 business tip.', 'history': []}
    r = requests.post(url, json=payload)
    print(f"Status: {r.status_code}")
    print(f"Response: {json.dumps(r.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")

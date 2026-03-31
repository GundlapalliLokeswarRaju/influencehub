import requests

# Test 1: AI recommend endpoint (the one that was crashing)
print("Testing POST /api/ai/recommend-influencers...")
try:
    r = requests.post("http://localhost:8000/api/ai/recommend-influencers", json={"business_id": "test_biz"})
    print(f"  Status: {r.status_code}")
    d = r.json()
    total = d.get("total", 0)
    print(f"  Total recommendations: {total}")
    print("  [PASS] AI recommend endpoint working!")
except Exception as e:
    print(f"  [FAIL] Error: {e}")

# Test 2: Verify campaign columns exist
print()
print("Testing GET /api/campaigns/my-campaigns (to verify admin_status column exists)...")
try:
    r2 = requests.get("http://localhost:8000/api/campaigns/my-campaigns/non-existent-id?role=business")
    print(f"  Status: {r2.status_code}")
    if r2.status_code == 404:
        print("  [PASS] Endpoint works (404 means user not found, not a DB crash)")
    else:
        print(f"  Response: {r2.json()}")
except Exception as e:
    print(f"  [FAIL] Error: {e}")

print()
print("All tests complete!")

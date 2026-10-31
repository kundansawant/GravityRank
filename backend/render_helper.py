import os
import sys
import httpx
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

RENDER_API_KEY = os.environ.get("RENDER_API_KEY", "")
RENDER_SERVICE_ID = os.environ.get("RENDER_SERVICE_ID", "srv-dasjbjo473hc738ipqg0")
BASE_URL = "https://api.render.com/v1"

headers = {
    "Authorization": f"Bearer {RENDER_API_KEY}",
    "Accept": "application/json",
    "Content-Type": "application/json"
}

def get_latest_deploy():
    url = f"{BASE_URL}/services/{RENDER_SERVICE_ID}/deploys?limit=1"
    r = httpx.get(url, headers=headers)
    if r.status_code == 200:
        data = r.json()
        if data:
            d = data[0]['deploy']
            print(f"Deploy ID: {d['id']} | Status: {d['status']} | Commit: {d.get('commit', {}).get('id', '')[:7]} - {d.get('commit', {}).get('message', '')}")
            return d
    print(f"Failed to fetch deploy: {r.status_code} {r.text}")
    return None

def trigger_deploy(clear_cache: bool = False):
    url = f"{BASE_URL}/services/{RENDER_SERVICE_ID}/deploys"
    payload = {"clearCache": "clear" if clear_cache else "do_not_clear"}
    r = httpx.post(url, headers=headers, json=payload)
    if r.status_code in [200, 201]:
        d = r.json()
        print(f"Triggered Deploy ID: {d['id']} | Status: {d['status']}")
        return d
    print(f"Failed to trigger deploy: {r.status_code} {r.text}")
    return None

if __name__ == "__main__":
    action = sys.argv[1] if len(sys.argv) > 1 else "status"
    if action == "status":
        get_latest_deploy()
    elif action == "deploy":
        trigger_deploy()

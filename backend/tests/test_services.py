from fastapi.testclient import TestClient
from app.main import app
from app import services

def test_services(monkeypatch):
    monkeypatch.setattr(services, "places", lambda *a: [{"name": "Pharmacie", "km": 0.2}])
    monkeypatch.setattr(services, "translate", lambda t, tg, s="en": "bonjour")
    with TestClient(app) as c:
        p = c.get("/api/plan", params={"city": "marrakech", "budget": 4000, "days": 3, "travelers": 2}).json()
        assert not p["short"] and p["spent_mad"] <= 4000 and len(p["days_plan"]) == 3
        assert c.get("/api/plan", params={"city": "marrakech", "budget": 100, "days": 5, "travelers": 4}).json()["short"]
        assert c.get("/api/emergency").json()[0]["number"] == "19"
        assert c.get("/api/places", params={"lat": 31.6, "lon": -7.9}).json()[0]["name"] == "Pharmacie"
        assert c.post("/api/translate", json={"text": "unseen sentence", "target": "fr"}).json()["text"] == "bonjour"
        assert c.post("/api/push/register", json={"token": "ExponentPushToken[abc]", "city": "fes"}).status_code == 204
        h = {"Authorization": "Bearer " + c.post("/api/admin/login", json={"username": "demo", "password": "rahal2026"}).json()["token"]}
        assert c.put("/api/admin/moderation", json={"hidden": ["p1"], "audit": [1]}, headers=h).status_code == 200
        assert c.get("/api/moderation").json() == {"hidden": ["p1"]}

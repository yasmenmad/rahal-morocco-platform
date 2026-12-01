from fastapi.testclient import TestClient
from app.main import app

def test_flow(tmp_path, monkeypatch):
    with TestClient(app) as c:
        assert c.get("/api/health").json()["ok"]
        cs = c.get("/api/cities").json(); assert len(cs) == 11 and "radarNodes" not in cs[0]
        assert c.get("/api/cities/marrakech").json()["radarNodes"]
        assert c.get("/api/cities/nearby", params={"lat": 31.63, "lon": -7.98}).json()[0]["id"] == "marrakech"
        assert len(c.get("/api/content/targa").json()) >= 7 and c.get("/api/i18n/fr").json()
        r = c.post("/api/reports", json={"city": "marrakech", "level": "safe", "location": "Bab Agnaou", "note": "Well lit tonight"}); assert r.status_code == 201
        assert c.post("/api/reports", json={"city": "x", "level": "bad", "location": "ab", "note": "xx"}).status_code == 422
        assert c.post("/api/events", json={"sid": "t1", "type": "screen", "value": "radar"}).status_code == 204
        assert c.get("/api/admin/stats").status_code == 401
        h = {"Authorization": "Bearer " + c.post("/api/admin/login", json={"username": "demo", "password": "rahal2026"}).json()["token"]}
        assert c.get("/api/admin/stats", headers=h).json()["events"] >= 1
        rid = c.get("/api/admin/reports", headers=h).json()[0]["id"]
        assert c.patch(f"/api/admin/reports/{rid}", json={"status": "approved"}, headers=h).status_code == 200
        assert any(x["location"] == "Bab Agnaou" for x in c.get("/api/reports").json())

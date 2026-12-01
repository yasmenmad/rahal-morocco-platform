from fastapi.testclient import TestClient
from app.main import app
from app import services, serenity

def test_build_pure():
    r = serenity.build({"police": 5, "hospital": 2, "pharmacy": 9, "lamps": 300}, {"temperature_2m": 41, "wind_speed_10m": 10, "precipitation": 0, "weather_code": 1}, [("suspect", 0)], {"level": 3, "source": "Gov"})
    assert r["score"] == 70 + 9 + 4 + 5 + 10 - 6 - 7 - 15 and r["level"] == "Normal" and len(r["components"]) == 5
    assert serenity.build(None, None, [], None)["simulated"]

def test_endpoints(monkeypatch):
    monkeypatch.setattr(services, "osm_counts", lambda *a: {"police": 3, "hospital": 1, "pharmacy": 4, "lamps": 75})
    monkeypatch.setattr(services, "weather", lambda *a: {"temperature_2m": 24, "wind_speed_10m": 8, "precipitation": 0, "weather_code": 0})
    with TestClient(app) as c:
        d = c.get("/api/serenity/fes").json()
        assert d["score"] == 70 + 9 + 2 + 4 + 5 and not d["simulated"] and "OpenStreetMap" in d["sources_live"]
        assert any(x["score"] == d["score"] for x in c.get("/api/serenity").json() if x["city"] == "fes")
        h = {"Authorization": "Bearer " + c.post("/api/admin/login", json={"username": "demo", "password": "rahal2026"}).json()["token"]}
        assert c.put("/api/admin/advisory", json={"level": 2, "source": "Official advisory"}, headers=h).status_code == 200
        assert len(c.get("/api/serenity/method").json()["method"]) >= 6

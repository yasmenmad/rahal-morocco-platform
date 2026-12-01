import os, time, math, asyncio, threading
from contextlib import asynccontextmanager
from datetime import timedelta, timezone
from collections import Counter
from pathlib import Path
import jwt
from fastapi import FastAPI, Depends, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy import text
from .db import Session, City, Content, Report, Event, Profile, Device, KV, Snapshot, init_db, engine, now
from . import services as svc, serenity as sx
from .seed import seed

SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me")
ADMIN_USER, ADMIN_PW = os.getenv("ADMIN_USER", "demo"), os.getenv("ADMIN_PASSWORD", "rahal2026")


aw = lambda d: d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def serenity_for(s, c, force=False):
    snap = s.query(Snapshot).filter_by(city=c.id).order_by(Snapshot.id.desc()).first()
    if snap and not force and (now() - aw(snap.ts)).total_seconds() < 2700: return snap.data
    def live(key, ttl, fn):
        try: return svc.cached(key, ttl, fn)
        except Exception: return None
    osm, wx = live(("osm", c.id), 86400, lambda: svc.osm_counts(c.lat, c.lon)), live(("wx", c.id), 1800, lambda: svc.weather(c.lat, c.lon))
    reps = [(r.level, (now() - aw(r.created)).total_seconds() / 86400) for r in s.query(Report).filter(Report.city == c.id, Report.status == "approved", Report.created >= now() - timedelta(days=14))]
    adv = s.get(KV, "advisory"); d = sx.build(osm, wx, reps, adv.data if adv else None); d.update(city=c.id, as_of=now().isoformat())
    if d["score"] is not None: s.add(Snapshot(city=c.id, score=d["score"], data=d, ts=now())); s.commit()
    elif snap: return snap.data
    return d


def _refresh_all():
    with Session() as s:
        for c in s.query(City):
            try: serenity_for(s, c, force=True)
            except Exception: pass
            time.sleep(3)  # be gentle with the public Overpass server


async def _refresher():
    while True:
        await asyncio.to_thread(_refresh_all); await asyncio.sleep(3600)


@asynccontextmanager
async def lifespan(_):
    init_db(); seed()
    task = asyncio.create_task(_refresher()) if os.getenv("LIVE_REFRESH") == "1" else None
    yield
    if task: task.cancel()


app = FastAPI(title="RAHAL API", version="1.0.0", description="Morocco travel safety, budget and community API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "*").split(","), allow_methods=["*"], allow_headers=["*"])


def db():
    s = Session()
    try: yield s
    finally: s.close()


HITS: dict = {}
def limit(req: Request):
    k = req.client.host if req.client else "x"; t = time.time()
    h = [x for x in HITS.get(k, []) if t - x < 60]
    if len(h) >= 120: raise HTTPException(429, "Too many requests")
    HITS[k] = h + [t]


def admin(authorization: str = Header(default="")):
    try: jwt.decode(authorization.removeprefix("Bearer "), SECRET, algorithms=["HS256"])
    except Exception: raise HTTPException(401, "Admin login required")


# ---------- public: catalogue ----------
@app.get("/api/health")
def health(): return {"ok": True, "db": engine.dialect.name}


def brief(c): return {k: v for k, v in c.data.items() if k not in ("radarNodes", "streets")} | {"lat": c.lat, "lon": c.lon}


@app.get("/api/cities")
def cities(s=Depends(db)): return [brief(c) for c in s.query(City).order_by(City.name)]


@app.get("/api/cities/nearby")
def nearby(lat: float, lon: float, limit: int = 3, s=Depends(db)):
    """Closest cities. Uses PostGIS ST_DistanceSphere on PostgreSQL, haversine elsewhere."""
    if engine.dialect.name == "postgresql":
        q = text("SELECT id, ST_DistanceSphere(ST_MakePoint(lon,lat), ST_MakePoint(:lo,:la)) d FROM cities ORDER BY d LIMIT :n")
        return [{"id": r.id, "km": round(r.d / 1000, 1)} for r in s.execute(q, {"lo": lon, "la": lat, "n": limit})]
    hv = lambda c: 6371 * 2 * math.asin(math.sqrt(math.sin(math.radians(c.lat - lat) / 2) ** 2 + math.cos(math.radians(lat)) * math.cos(math.radians(c.lat)) * math.sin(math.radians(c.lon - lon) / 2) ** 2))
    return sorted(({"id": c.id, "km": round(hv(c), 1)} for c in s.query(City)), key=lambda x: x["km"])[:limit]


@app.get("/api/cities/{cid}")
def city(cid: str, s=Depends(db)):
    c = s.get(City, cid)
    if not c: raise HTTPException(404, "Unknown city")
    return c.data | {"lat": c.lat, "lon": c.lon}


@app.get("/api/content/{kind}")
def content(kind: str, city: str | None = None, s=Depends(db)):
    """kind: targa | member | team | feed | citydb | tips | pins | report"""
    q = s.query(Content).filter(Content.kind == kind, Content.hidden == False)
    if city: q = q.filter(Content.city == city.lower())
    return [c.data for c in q.order_by(Content.pk)]


@app.get("/api/i18n/{lang}")
def i18n(lang: str, s=Depends(db)):
    c = s.query(Content).filter_by(kind="i18n", key=lang).first()
    if not c: raise HTTPException(404, "Languages: fr, ar")
    return c.data


# ---------- public: community input ----------
class ReportIn(BaseModel):
    city: str = Field(max_length=32); level: str = Field(pattern="^(safe|caution|suspect)$")
    location: str = Field(min_length=2, max_length=120); note: str = Field(min_length=3, max_length=600); sid: str = Field(default="", max_length=64)


@app.post("/api/reports", status_code=201, dependencies=[Depends(limit)])
def post_report(r: ReportIn, s=Depends(db)):
    row = Report(**r.model_dump(), status="pending"); s.add(row); s.commit()
    return {"id": row.id, "status": row.status}


@app.get("/api/reports")
def reports(city: str | None = None, s=Depends(db)):
    q = s.query(Report).filter(Report.status == "approved")
    if city: q = q.filter(Report.city == city.lower())
    return [{"id": r.id, "city": r.city, "level": r.level, "location": r.location, "note": r.note, "created": r.created} for r in q.order_by(Report.id.desc()).limit(50)]


class EventIn(BaseModel):
    sid: str = Field(max_length=64); type: str = Field(pattern="^[a-z_]{1,24}$"); value: str = Field(default="", max_length=80)


@app.post("/api/events", status_code=204, dependencies=[Depends(limit)])
def post_event(e: EventIn, s=Depends(db)):
    s.add(Event(**e.model_dump())); s.commit()


@app.get("/api/profile/{sid}")
def get_profile(sid: str, s=Depends(db)):
    p = s.get(Profile, sid); return p.data if p else {}


@app.put("/api/profile/{sid}", dependencies=[Depends(limit)])
def put_profile(sid: str, data: dict, s=Depends(db)):
    if len(str(data)) > 60000: raise HTTPException(413, "Profile too large")
    p = s.get(Profile, sid) or Profile(sid=sid); p.data, p.updated = data, now(); s.merge(p); s.commit(); return {"ok": True}


# ---------- admin ----------
class Login(BaseModel): username: str; password: str


@app.post("/api/admin/login", dependencies=[Depends(limit)])
def login(b: Login):
    if b.username != ADMIN_USER or b.password != ADMIN_PW: raise HTTPException(401, "Wrong credentials")
    return {"token": jwt.encode({"sub": b.username, "exp": now() + timedelta(hours=8)}, SECRET, algorithm="HS256")}


@app.get("/api/admin/events", dependencies=[Depends(admin)])
def admin_events(days: int = 90, s=Depends(db)):
    t0 = now() - timedelta(days=days); q = s.query(Event).filter(Event.ts >= t0).order_by(Event.ts).limit(20000)
    return {"sessions": s.query(Event.sid).filter(Event.ts >= t0).distinct().count(), "events": [{"t": e.type, "v": e.value, "ts": int(e.ts.timestamp() * 1000)} for e in q]}


@app.get("/api/admin/stats", dependencies=[Depends(admin)])
def stats(days: int = 30, s=Depends(db)):
    ev = s.query(Event).filter(Event.ts >= now() - timedelta(days=days)).all(); top = lambda t: Counter(e.value for e in ev if e.type == t).most_common(8)
    return {"events": len(ev), "sessions": len({e.sid for e in ev}), "by_type": dict(Counter(e.type for e in ev)), "per_day": dict(sorted(Counter(e.ts.date().isoformat() for e in ev).items())),
            "top_screens": top("screen"), "top_cities": top("city"), "languages": top("lang"), "pending_reports": s.query(Report).filter_by(status="pending").count(), "profiles": s.query(Profile).count()}


@app.get("/api/admin/reports", dependencies=[Depends(admin)])
def admin_reports(status: str = "pending", s=Depends(db)):
    return [{"id": r.id, "city": r.city, "level": r.level, "location": r.location, "note": r.note, "status": r.status, "created": r.created} for r in s.query(Report).filter_by(status=status).order_by(Report.id.desc())]


class Status(BaseModel): status: str = Field(pattern="^(approved|rejected|pending)$")


@app.patch("/api/admin/reports/{rid}", dependencies=[Depends(admin)])
def moderate(rid: int, b: Status, s=Depends(db)):
    r = s.get(Report, rid)
    if not r: raise HTTPException(404, "Not found")
    r.status = b.status; s.commit()
    if b.status == "approved" and r.level in ("caution", "suspect"):  # alert nearby travellers
        try: svc.push([d.token for d in s.query(Device).filter_by(city=r.city)], "Safety update: " + r.city.title(), f"{r.location}: {r.note[:100]}")
        except Exception: pass
    return {"ok": True}


@app.patch("/api/admin/content/{kind}/{key}", dependencies=[Depends(admin)])
def hide(kind: str, key: str, hidden: bool, s=Depends(db)):
    n = s.query(Content).filter_by(kind=kind, key=key).update({"hidden": hidden}); s.commit()
    if not n: raise HTTPException(404, "Not found")
    return {"ok": True}


@app.get("/api/admin/profiles", dependencies=[Depends(admin)])
def admin_profiles(s=Depends(db)): return [{"sid": p.sid, **(p.data or {}), "avatar": None} for p in s.query(Profile).order_by(Profile.updated.desc()).limit(500)]


# ---------- planner, OpenStreetMap, translation, push, moderation ----------
@app.get("/api/plan")
def plan(city: str, budget: int = 4000, days: int = 3, travelers: int = 2, s=Depends(db)):
    c, d = s.get(City, city), s.query(Content).filter_by(kind="citydb", key=city).first()
    if not c or not d: raise HTTPException(404, "Unknown city")
    T = {k: [x for x in s.query(Content).filter_by(kind="tiers", key=k).first().data["v"]] for k in ("stay", "food", "move", "tiers")}
    return svc.plan(d.data, c.data, max(100, budget), min(30, max(1, days)), min(12, max(1, travelers)), T)


@app.get("/api/places", dependencies=[Depends(limit)])
def places(lat: float, lon: float, kind: str = "police", radius: int = 1500):
    if kind not in svc.KINDS: raise HTTPException(422, "kind: police | hospital | pharmacy")
    radius = min(radius, 5000)
    try: return svc.cached(("p", round(lat, 3), round(lon, 3), kind, radius), 3600, lambda: svc.places(lat, lon, radius, kind))
    except Exception: raise HTTPException(502, "OpenStreetMap service unavailable")


@app.get("/api/emergency")
def emergency(): return svc.EMERGENCY


class Tr(BaseModel): text: str = Field(min_length=1, max_length=400); target: str = Field(pattern="^(fr|ar|en)$"); source: str = Field(default="en", pattern="^(fr|ar|en)$")


@app.post("/api/translate", dependencies=[Depends(limit)])
def translate(b: Tr, s=Depends(db)):
    row = s.query(Content).filter_by(kind="i18n", key=b.target).first()
    if row and b.text in row.data: return {"text": row.data[b.text], "source": "catalogue"}
    try: return {"text": svc.cached(("t", b.text, b.source, b.target), 86400, lambda: svc.translate(b.text, b.target, b.source)), "source": "service"}
    except Exception: raise HTTPException(502, "Translation service unavailable")


class Dev(BaseModel): token: str = Field(pattern="^Expo(nent)?PushToken\\[.+\\]$"); sid: str = Field(default="", max_length=64); city: str = Field(default="marrakech", max_length=32)


@app.post("/api/push/register", status_code=204, dependencies=[Depends(limit)])
def register(b: Dev, s=Depends(db)): s.merge(Device(**b.model_dump())); s.commit()


class Push(BaseModel): title: str = Field(max_length=80); body: str = Field(max_length=300); city: str | None = None


@app.post("/api/admin/push", dependencies=[Depends(admin)])
def admin_push(b: Push, s=Depends(db)):
    q = s.query(Device); q = q.filter_by(city=b.city) if b.city else q
    toks = [d.token for d in q]
    try: return {"devices": len(toks), "sent": svc.push(toks, b.title, b.body)}
    except Exception: raise HTTPException(502, "Push service unavailable")


@app.get("/api/moderation")
def moderation_public(s=Depends(db)):
    r = s.get(KV, "moderation"); d = dict(r.data) if r else {}; d.pop("audit", None); return d


@app.get("/api/admin/moderation", dependencies=[Depends(admin)])
def moderation_admin(s=Depends(db)):
    r = s.get(KV, "moderation"); return r.data if r else {}


@app.put("/api/admin/moderation", dependencies=[Depends(admin)])
def moderation_put(data: dict, s=Depends(db)):
    if len(str(data)) > 200000: raise HTTPException(413, "Too large")
    s.merge(KV(key="moderation", data=data)); s.commit(); return {"ok": True}


# ---------- live serenity index ----------
@app.get("/api/serenity")
def serenity_all(s=Depends(db)):
    out = []
    for c in s.query(City):
        snap = s.query(Snapshot).filter_by(city=c.id).order_by(Snapshot.id.desc()).first()
        out.append(snap.data if snap else {"city": c.id, "score": None, "simulated": True})
    return out


@app.get("/api/serenity/method")
def serenity_method(): return {"method": sx.METHOD, "sources": ["OpenStreetMap (ODbL)", "Open-Meteo (CC BY 4.0)", "RAHAL community reports", "Admin-entered travel advisory"]}


@app.get("/api/serenity/{cid}", dependencies=[Depends(limit)])
def serenity_city(cid: str, refresh: bool = False, s=Depends(db)):
    c = s.get(City, cid)
    if not c: raise HTTPException(404, "Unknown city")
    return serenity_for(s, c, force=False)


@app.get("/api/serenity/{cid}/history")
def serenity_history(cid: str, days: int = 7, s=Depends(db)):
    q = s.query(Snapshot).filter(Snapshot.city == cid, Snapshot.ts >= now() - timedelta(days=days)).order_by(Snapshot.ts)
    return [{"ts": x.ts, "score": x.score} for x in q]


class Adv(BaseModel): level: int = Field(ge=1, le=4); source: str = Field(max_length=80); url: str = Field(default="", max_length=200)


@app.put("/api/admin/advisory", dependencies=[Depends(admin)])
def set_advisory(b: Adv, s=Depends(db)):
    """Enter the current official travel advisory level (1-4) and its source, e.g. a government travel advice page."""
    s.merge(KV(key="advisory", data=b.model_dump() | {"as_of": now().isoformat()})); s.commit(); return {"ok": True}


# ---------- front end ----------
WEB = Path(__file__).resolve().parents[2] / "web"
if WEB.exists(): app.mount("/", StaticFiles(directory=WEB, html=True), name="web")

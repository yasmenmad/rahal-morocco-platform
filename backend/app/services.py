"""External services: OpenStreetMap (Overpass), translation, Expo push, and the budget planner."""
import math, os, time
import httpx

_C: dict = {}
def cached(key, ttl, fn):
    v = _C.get(key)
    if v and time.time() - v[0] < ttl: return v[1]
    r = fn(); _C[key] = (time.time(), r); return r


def hav(a, b, c, d):
    p = math.radians
    return 6371 * 2 * math.asin(math.sqrt(math.sin(p(c - a) / 2) ** 2 + math.cos(p(a)) * math.cos(p(c)) * math.sin(p(d - b) / 2) ** 2))


KINDS = {"police": '["amenity"="police"]', "hospital": '["amenity"~"hospital|clinic"]', "pharmacy": '["amenity"="pharmacy"]'}
OVERPASS = os.getenv("OVERPASS_URL", "https://overpass-api.de/api/interpreter")


def places(lat, lon, radius, kind):
    """Real police stations, hospitals and pharmacies from OpenStreetMap."""
    f = KINDS[kind]
    q = f"[out:json][timeout:20];(node{f}(around:{radius},{lat},{lon});way{f}(around:{radius},{lat},{lon}););out center 40;"
    r = httpx.post(OVERPASS, data={"data": q}, timeout=25); r.raise_for_status(); out = []
    for e in r.json()["elements"]:
        la, lo = e.get("lat") or e["center"]["lat"], e.get("lon") or e["center"]["lon"]; t = e.get("tags", {})
        out.append({"id": e["id"], "kind": kind, "name": t.get("name") or t.get("name:fr") or kind.title(), "lat": la, "lon": lo, "phone": t.get("phone"), "km": round(hav(lat, lon, la, lo), 2)})
    return sorted(out, key=lambda x: x["km"])


def translate(text, target, source="en"):
    """LibreTranslate-compatible server if TRANSLATE_URL is set, otherwise the free MyMemory API."""
    url = os.getenv("TRANSLATE_URL")
    if url:
        r = httpx.post(url, json={"q": text, "source": source, "target": target, "api_key": os.getenv("TRANSLATE_KEY", "")}, timeout=15); r.raise_for_status(); return r.json()["translatedText"]
    r = httpx.get("https://api.mymemory.translated.net/get", params={"q": text, "langpair": f"{source}|{target}"}, timeout=15); r.raise_for_status()
    return r.json()["responseData"]["translatedText"]


def push(tokens, title, body, data=None):
    sent = 0
    for i in range(0, len(tokens), 100):
        chunk = tokens[i:i + 100]
        r = httpx.post("https://exp.host/--/api/v2/push/send", json=[{"to": t, "title": title, "body": body, "data": data or {}, "sound": "default"} for t in chunk], timeout=15)
        sent += len(chunk) if r.is_success else 0
    return sent


EMERGENCY = [{"name": "Police", "number": "19", "note": "Urban areas"}, {"name": "Royal Gendarmerie", "number": "177", "note": "Rural areas and roads"}, {"name": "Civil Protection / Ambulance", "number": "15", "note": "Medical emergencies and fire"}]

_r = lambda x: math.floor(x + .5)  # JavaScript Math.round


def plan(db, city, B, D, N, T):
    """Python port of the prototype planner (planFor). db = city budget tables, T = tier labels."""
    rooms, nights = math.ceil(N / 2), max(D - 1, 0)
    sn = lambda t: N * db["stay"][0] if t == 0 else rooms * db["stay"][t]
    fd = lambda t: N * _r(db["food"][t] * 2.5)
    mv = lambda t: N * db["move"][0] if t == 0 else db["move"][t]
    fn = {"stay": lambda t: nights * sn(t), "food": lambda t: D * fd(t), "move": lambda t: D * mv(t)}
    top = {"stay": 4 if nights else 0, "food": 2, "move": 2}; W = {"stay": .4, "food": .26, "move": .1}; P = {"stay": 0, "food": 0, "move": 0}
    cost = lambda: sum(fn[k](P[k]) for k in P); mn = cost(); short = B < mn; acts = []
    if not short:
        for k in W:
            while P[k] < top[k] and fn[k](P[k] + 1) <= W[k] * B: P[k] += 1
        while cost() > B * .95:
            ks = sorted((k for k in P if P[k] > 0), key=lambda k: -fn[k](P[k]))
            if not ks: break
            P[ks[0]] -= 1
        up = True
        while up:
            up = False
            for k in P:
                if P[k] < top[k] and cost() + fn[k](P[k] + 1) - fn[k](P[k]) <= B * .8: P[k] += 1; up = True
        rem = B - cost()
        for a in db["act"]:
            if len(acts) >= D * 2: break
            ac = a[1] * N
            if ac == 0 or ac <= rem - B * .05: acts.append(a); rem -= ac
    days, ai, at = [], 0, 0
    for d in range(1, D + 1):
        da = acts[ai:ai + 2]; ai += len(da); ac = sum(a[1] * N for a in da); at += ac
        st = sn(P["stay"]) if d < D else 0; f, m = fd(P["food"]), mv(P["move"])
        days.append({"day": d, "activities": [a[0] for a in da], "activities_mad": ac, "food_mad": f, "transport_mad": m, "stay_mad": st, "total_mad": ac + f + m + st})
    cat = {"stay": sum(x["stay_mad"] for x in days), "food": sum(x["food_mad"] for x in days), "transport": sum(x["transport_mad"] for x in days), "activities": at}
    spent = sum(cat.values()); ti = P["stay"] if nights else min(4, P["food"] * 2 + P["move"])
    return {"city": city["name"], "budget_mad": B, "days": D, "travelers": N, "short": short, "min_cost_mad": mn, "spent_mad": spent, "left_mad": B - spent,
            "per_day_mad": _r(B / D), "eur": round(B / 10.85), "usd": round(B / 9.95), "tier": T["tiers"][ti], "stay": T["stay"][P["stay"]], "food": T["food"][P["food"]], "transport": T["move"][P["move"]],
            "breakdown": cat, "days_plan": days}


def osm_counts(lat, lon, r=1500):
    """Real amenity counts around a point from OpenStreetMap."""
    sets = {"police": '["amenity"="police"]', "hospital": '["amenity"~"hospital|clinic"]', "pharmacy": '["amenity"="pharmacy"]', "lamps": '["highway"="street_lamp"]'}
    out = {}
    for k, f in sets.items():
        q = f"[out:json][timeout:25];(node{f}(around:{r},{lat},{lon});way{f}(around:{r},{lat},{lon}););out count;"
        resp = httpx.post(OVERPASS, data={"data": q}, timeout=30); resp.raise_for_status()
        out[k] = int(resp.json()["elements"][0]["tags"]["total"])
    return out


def weather(lat, lon):
    """Current conditions from Open-Meteo (free, no key)."""
    r = httpx.get("https://api.open-meteo.com/v1/forecast", params={"latitude": lat, "longitude": lon, "current": "temperature_2m,wind_speed_10m,precipitation,weather_code", "timezone": "auto"}, timeout=15)
    r.raise_for_status(); return r.json()["current"]

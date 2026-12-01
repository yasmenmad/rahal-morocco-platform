import json, re
from pathlib import Path
from .db import Session, City, Content

D = Path(__file__).resolve().parent.parent / "seed"
J = lambda n: json.loads((D / f"{n}.json").read_text(encoding="utf-8"))


def latlon(c):
    v = {h: float(n) for n, h in re.findall(r"([\d.]+)\s*°?\s*([NSEW])", c)}
    return v.get("N", -v.get("S", 0)), v.get("E", -v.get("W", 0))


def row(keys, r):
    return dict(zip(keys, r))


def seed():
    with Session() as s:
        if s.query(City).count():
            return
        for k, c in J("cities_data").items():
            la, lo = latlon(c["coords"])
            s.add(City(id=k, name=c["name"], arabic=c.get("arabic"), region=c.get("region"), lat=la, lon=lo, data=c))
        add = lambda kind, key, city, data: s.add(Content(kind=kind, key=str(key), city=city, data=data))
        for t in J("targa_items"): add("targa", t["id"], t["city"].lower(), t)
        for m in J("members"):
            d = row(["id", "name", "country", "city", "days", "budget_mad", "interests", "languages", "kind", "bio"], m); add("member", d["id"], d["city"], d)
        for t in J("teams"):
            d = row(["id", "title", "city", "dates", "joined", "capacity", "price_mad", "tags", "host", "desc"], t); add("team", d["id"], d["city"], d)
        for f in J("feed"):
            d = row(["id", "user", "city", "text", "likes", "comments_count", "comments", "kind", "saved", "photo"], f); add("feed", d["id"], d["city"], d)
        for r in J("citizen_reports"): add("report", r["id"], r["city"].lower(), r)
        for k, v in J("city_db").items(): add("citydb", k, k, v)
        for k, v in J("city_tips").items(): add("tips", k, k, {"tips": v})
        for p in J("map_pins"): add("pins", p["key"], p["key"], p)
        rows = J("i18n")
        for i, lang in ((1, "fr"), (2, "ar")): add("i18n", lang, None, {r[0]: r[i] for r in rows})
        for k, f in (("stay", "stay_t"), ("food", "food_t"), ("move", "move_t"), ("tiers", "tier_n")): add("tiers", k, None, {"v": J(f)})
        s.commit()

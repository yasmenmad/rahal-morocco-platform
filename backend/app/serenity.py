"""Data-driven serenity index (0-100). NOT an official safety rating.
Base 70, plus/minus transparent components built from public data. See METHOD for the formula."""
import math

METHOD = [
    "Base score 70.",
    "Emergency services within 1.5 km (OpenStreetMap): police x3 (max 3), hospitals/clinics x2 (max 3), pharmacies x1 (max 5), up to +20.",
    "Street lighting (OpenStreetMap): mapped street lamps / 150, up to +10. Map completeness varies by city.",
    "Weather now (Open-Meteo): extreme heat or cold -6, wind over 50 km/h -5, rain over 5 mm -4, thunderstorm -6, capped at -15.",
    "Community reports (RAHAL, moderated, last 14 days, half-life about 3.5 days): safe +2, caution -3, high alert -7, clamped to +/-15.",
    "Travel advisory (set by admins from an official source): level 2 -5, level 3 -15, level 4 -30.",
    "Result clamped to 0-100. Bands: 85+ Calm, 70+ Normal, 50+ Caution, below 50 High alert.",
]
LEVELS = [(85, "Calm"), (70, "Normal"), (50, "Caution"), (0, "High alert")]
W = {"safe": 2, "caution": -3, "suspect": -7}


def build(osm, wx, reports, adv):
    comps = []
    add = lambda name, v, lo, hi, src, note: comps.append({"name": name, "value": round(v, 1), "min": lo, "max": hi, "source": src, "note": note})
    if osm:
        add("Emergency services nearby", min(osm["police"], 3) * 3 + min(osm["hospital"], 3) * 2 + min(osm["pharmacy"], 5), 0, 20, "OpenStreetMap",
            f"{osm['police']} police, {osm['hospital']} hospitals/clinics, {osm['pharmacy']} pharmacies within 1.5 km")
        add("Street lighting", min(osm["lamps"] / 150, 1) * 10, 0, 10, "OpenStreetMap", f"{osm['lamps']} mapped street lamps")
    if wx:
        p = 0
        if wx["temperature_2m"] > 38 or wx["temperature_2m"] < 0: p -= 6
        if wx["wind_speed_10m"] > 50: p -= 5
        if wx["precipitation"] > 5: p -= 4
        if wx["weather_code"] >= 95: p -= 6
        add("Weather now", max(p, -15), -15, 0, "Open-Meteo", f"{wx['temperature_2m']} C, wind {wx['wind_speed_10m']} km/h, rain {wx['precipitation']} mm")
    if reports:
        v = max(-15, min(15, sum(W.get(l, 0) * math.exp(-a / 5) for l, a in reports)))
        add("Community reports", v, -15, 15, "RAHAL travellers (moderated)", f"{len(reports)} approved reports in 14 days")
    if adv and adv.get("level"):
        add("Travel advisory", {1: 0, 2: -5, 3: -15, 4: -30}.get(int(adv["level"]), 0), -30, 0, adv.get("source", "Official advisory"), f"Level {adv['level']}" + (f" ({adv['url']})" if adv.get("url") else ""))
    if not comps: return {"score": None, "simulated": True, "components": [], "sources_live": []}
    score = max(0, min(100, round(70 + sum(c["value"] for c in comps), 1)))
    return {"score": score, "level": next(n for t, n in LEVELS if score >= t), "simulated": False, "components": comps,
            "sources_live": sorted({c["source"] for c in comps}), "disclaimer": "Data-driven estimate from public sources. Not an official safety rating."}

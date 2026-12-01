# RAHAL (رحّال)

Voyager authentique, voyager en sécurité. A travel companion for Morocco: safe-corridor radar, medina map, dynamic budget planner, TARGA fair prices, crews and SOS, in English, French and Arabic (RTL).

Built for the Entrepreneurship module at ESTK, Université Ibn Tofaïl, by Yasmine Daoudi, Bassma Ben Amar, Hajar Rabhi, Soundous Ouyachchou and Hiba Dahbi-Essakli.

## Stack (from the Proof of Technology deck)

| Layer | Technology | Where |
|---|---|---|
| Mobile | React Native + TypeScript (Expo) | `mobile/` |
| Web app and prototype | HTML, CSS, JavaScript, Tailwind. Works standalone, with images embedded | `web/index.html` |
| Server | Python, FastAPI, REST | `backend/` |
| Data | PostgreSQL + PostGIS (SQLite for quick local runs) | `backend/app/db.py` |

## Run it

```bash
# 1. API + web app on SQLite, no setup
cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload          # http://localhost:8000  (docs: /docs)

# 2. Production-like: PostgreSQL + PostGIS
cp .env.example .env                    # set ADMIN_PASSWORD and JWT_SECRET
docker compose up --build

# 3. Mobile
cd mobile && npm install && EXPO_PUBLIC_RAHAL_URL=http://<your-ip>:8000/#app npx expo start
```

Open `/` for the presentation, `/#web` for the website, `/#app` for the app and `/#admin` for the admin panel (default login `demo` / the `ADMIN_PASSWORD` you set). Opening `web/index.html` directly, without the server, still works on embedded data.

## What is connected to the API

- Usage analytics from every visitor feed the admin dashboard (`POST /api/events`, `GET /api/admin/events`).
- Street reports go to a moderation queue (`POST /api/reports`, `PATCH /api/admin/reports/{id}`).
- Profile settings are stored per browser id (`PUT /api/profile/{sid}`).
- Catalogue endpoints: `/api/cities`, `/api/cities/{id}`, `/api/cities/nearby` (PostGIS), `/api/content/{targa|member|team|feed|citydb|tips|pins|report}`, `/api/i18n/{fr|ar}`.
- Admin endpoints use a JWT (`POST /api/admin/login`) and rate limiting protects public writes.

Run the tests with `cd backend && pytest`.

## Data and honesty

The seed data in `backend/seed/` comes from the working prototype: 10 cities with radar nodes and streets, budget tiers per city, 4 TARGA listings, 16 members, 11 crews, a feed, city tips, map pins and 240 translated UI strings. **Serenity scores and the Safe/Alert scenarios are simulated.** There are no official security feeds yet, which is exactly Phase 2 of the roadmap. Do not present them as real safety data.

## Roadmap (9 months)

| Phase | Tasks | Months |
|---|---|---|
| 1 Consolider | Finalise prototype (2), test with travellers (2) | M1 to M4 |
| 2 Structurer | Server and database (2), official safety sources (2) | M3 to M6 |
| 3 Publier | Launch mobile app (2), measure usage (3), improve continuously (2) | M5 to M9 |

## Native app, services and moderation

- **`mobile/`** is now a native React Native + TypeScript app with five screens (Radar with an OpenStreetMap map, Planner, TARGA, Crew, SOS), EN/FR/AR with RTL, and push registration. It talks to the API only. The original visual identity (terracotta, emerald, gold on alabaster) is kept, but it is a new UI and not a pixel copy of the prototype. Run `npm install && npx expo start` after setting `EXPO_PUBLIC_RAHAL_API`.
- **Planner:** `GET /api/plan?city=&budget=&days=&travelers=` is a server-side port of the prototype algorithm.
- **Map data:** `GET /api/places` returns real police stations, hospitals and pharmacies from OpenStreetMap (Overpass), cached for an hour. Map tiles come from OpenStreetMap (please respect its tile usage policy, or switch to your own provider before heavy traffic).
- **Translation:** `POST /api/translate` uses the catalogue first, then a LibreTranslate server (`TRANSLATE_URL`, `TRANSLATE_KEY`) or the free MyMemory API.
- **Push notifications:** devices register at `/api/push/register`. Approving a caution or high-alert street report pushes it to devices in that city, and `POST /api/admin/push` sends manual announcements (Expo Push Service).
- **Admin moderation:** the admin panel now saves to the server (`/api/admin/moderation`) and the public app applies it for every visitor.
- **Emergency numbers:** `/api/emergency` returns Morocco's national numbers (19, 177, 15). Check them against official sources before launch.

## Live serenity index (real, public data)

`GET /api/serenity/{city}` computes the index from public sources and returns every component with its source, so nothing is a black box. `GET /api/serenity/method` returns the formula, `/api/serenity/{city}/history` the trend.

| Component | Source | Range |
|---|---|---|
| Police, hospitals and pharmacies within 1.5 km | OpenStreetMap (Overpass) | 0 to +20 |
| Street lighting (mapped lamps) | OpenStreetMap | 0 to +10 |
| Weather now | Open-Meteo | 0 to -15 |
| Community reports, moderated, last 14 days | RAHAL travellers | -15 to +15 |
| Travel advisory level | Entered by an admin from an official source (`PUT /api/admin/advisory`) | 0 to -30 |

Set `LIVE_REFRESH=1` (already in `.env.example`) to refresh every city hourly. The web app and the native Radar screen switch from the simulated score to this one automatically when the API is reachable.

**This is an estimate, not an official safety rating.** OpenStreetMap coverage varies by city, so low counts can mean unmapped, not unsafe. Official police or civil protection statistics need an agreement with the authorities (for example DGSN or Protection Civile). When you have one, add it as a new component in `backend/app/serenity.py`: the structure is built for it. The Safe/Alert scenario toggle stays simulated because it is a what-if view.

## Still to do before a public launch

- Official data agreements, as above.
- More listings, members and crews: the catalogue is the prototype's. Add real partners through your own onboarding. This repo contains no invented real-world listings.
- The native app has not been run on devices by the author of this package. Expect to adjust package versions.
- Production hardening: HTTPS, a managed secret store, per-user accounts instead of one shared admin login, and a privacy policy for analytics and push tokens.

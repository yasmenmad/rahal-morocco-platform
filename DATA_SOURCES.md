# RAHAL data sources and audit notes (27 Nov 2026)

## What is verified from the web
| Data | Value used | Source | Caveat |
|---|---|---|---|
| Kenitra inexpensive meal | 29 MAD (range 15-50) | Numbeo, Kenitra | crowd-sourced |
| Kenitra mid-range meal for two | 175 MAD (100-400) | Numbeo | crowd-sourced |
| Kenitra local ticket / taxi start | 4.75 / 7 MAD | Numbeo | other sites show higher values, so ranges matter |
| Groceries (bread, eggs, chicken, cheese) | see CITY_DB.kenitra.shop | Numbeo | |
| Kenitra hotels | Assam Hotel USD 40; Jacaranda USD 83; Mamora USD 130; Urban Hotel and Spa USD 123 (Agoda); 3-star avg GBP 61, 4-star GBP 97, 5-star GBP 294 (Trip.com) | Agoda, Trip.com | converted at about 10 MAD/USD and 12.5 MAD/GBP; seasonal |
| Al Boraq Tanger-Kenitra | 79-139 MAD 2nd class | Medias24, Le360 (2018 launch fares) | OLD; ONCF promos in 2026 exist (49 MAD Yalla Al Atlas), check ONCF |
| Kenitra-Rabat conventional train | about 16 MAD | Hespress | OLD, verify |
| Bahia Palace (Marrakech) | 100 MAD foreign adult (was 70 in the app) | nomadotravel.app guide, 2026 | one source |
| Jardin Majorelle | 170 MAD (was 150) | nomadotravel.app; another site says 150, combo with YSL 315 | sources disagree |
| Kenitra attractions | Kasbah of Mehdia, Mehdia beach, Sidi Boughaba (34 15 N, 6 40 W) | Ramsar sheet, Lonely Planet, VisitRabat, travel.com | entry fees not found, set to 0 |
| Kenitra station | new station opened 2018; ONCF LGV works change some train times | Komoot, Le360 | |

## Not verified (be honest in the app)
- Coordinates in COMMON_PLACES are approximate (about 500 m), written from general knowledge, not downloaded from a map service. Use the backend /api/places (OpenStreetMap) for exact points.
- Kenitra dorm price (100 MAD), private driver (350 MAD), top food tier and activity fees are estimates.
- Safety scores, "Verified Hygiene Venue", "Patrolled Safe Corridor", radar node statuses and TARGA listings in the older cities are simulated. Kenitra shows N/A instead of an invented score.

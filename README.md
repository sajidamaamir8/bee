# 🐝 Smart Bee Farm — Bee Tech Algeria

A complete beekeeping management & education platform: apiaries, hives, inspections,
honey production, bee health, finance (DZD), customers, seasonal calendar adapted to
Algeria, learning/quizzes/research, and an on-device AI assistant — in **English,
Français and العربية (with full RTL)**.

## ▶ Run it (no build, no server, no Node required)

Double-click **`index.html`** — or serve the folder statically:

```powershell
# any static server works, e.g.
npx serve .        # or:  python -m http.server 8000
```

Works offline after first load over http(s) (service worker + localStorage database).
Opening `index.html` directly from disk works, but the offline cache needs a local server.

## 🔑 Demo accounts (password `123456`)

| Role | Email | Can do |
|---|---|---|
| 👩‍🌾 Farmer / Beekeeper | `farmer@bee.dz` | Manage apiaries, hives, inspections, production, health, finance, sales |
| 🎓 Student | `student@bee.dz` | Courses, quizzes, glossary, research records (farm data read-only) |
| 👨‍🏫 Administrator / Teacher | `admin@bee.dz` | Everything + manage users |

## 📦 Modules

- **Dashboard** — apiaries/hives, active & weak colonies, total honey, expenses,
  income, net profit (DZD), upcoming inspections, top producers, charts.
- **Apiaries & Beehives** — unique hive codes (enforced, e.g. `DZ-09-001`), location,
  wilaya (all 58), installation date, queen status/marking, colony strength, frames,
  per-hive development history.
- **Inspections** — purpose, queen seen, brood, stores, Varroa, health score;
  saving one auto-reschedules the next inspection (+14 days).
- **Honey Production** — harvest date/product/kg/quality/moisture/storage, per-hive
  and per-season comparison charts.
- **Bee Health** — Varroa monitoring chart (mites/100 bees, thresholds), disease &
  pest reference, interventions log, vet flags, confidence labelling.
- **Finance** — income/expenses ledger, cost per kg, net profit; **Customers & Sales**
  with paid/partial/unpaid tracking and outstanding balances.
- **🗺️ Bee Forage Map (new)** — real interactive map of Algeria with **all 69 wilaya borders**
  (vendored `data/wilayas-69.geojson`, from [alaeddine3006/Algeria-Cities](https://github.com/alaeddine3006/Algeria-Cities),
  derived from OpenStreetMap, **ODbL 1.0** — attribution shown on the page). Wilayas are coloured
  by 12 honeybee forage zones (citrus belt, Djurdjura, Aurès, Hodna, steppe, M'Zab, deep Sahara,
  sidr pockets…). Click any wilaya for its zone's grazing bees (*telliana*/*sahariensis*), honeys,
  climate and honeybee plants; your own apiaries are plotted and matched to their wilaya/zone by
  point-in-polygon; numbered zone markers and zone cards still work; pick a month to see what's in
  bloom; full honeybee-plants directory (citrus, rosemary, thyme, lavender, chestnut, sidr, date palm…).
  Note: the map loads over http(s) (or GitHub Pages) — `fetch` is blocked under `file://`, in which
  case the numbered zone markers remain as a fallback.
- **Seasonal Calendar** — month-by-month Algerian activities, flowering & nectar flow
  (Blida citrus, Djurdjura thyme, Saharan flows, sidr), feeding, inspections, harvest.
- **Learn** — Algerian subspecies (*sahariensis*, *telliana* vs imported), castes &
  life cycle, local honey varieties, articles/tutorials, courses.
- **Quizzes / Glossary / Research** — scored quizzes with explanations & saved results,
  AR/FR/EN terminology, research records and student progress.
- **🤖 AI Assistant** — answers bee questions, analyses your farm data, generates farm
  reports, gives seasonal advice. Every answer is labelled
  🔬 *Established science* / 💡 *Recommendation* / ⚠ *Uncertain — needs diagnosis*.
  It never guesses doses or diagnoses (e.g. foulbrood/Nosema → vet/lab).
- **Reports** — daily/monthly/annual summaries, per-month and per-season tables,
  **Export Excel** (.xls) and **Print/PDF**.
- **Settings** — language switch, offline sync status, JSON backup export/import,
  demo-data reset.

## 💾 Data & offline sync

Data lives in the browser (`localStorage`, key `sbf_db_v1`) — seed data is a realistic
Algerian demo farm (Blida citrus, Tikjda mountain, Ghardaïa Saharan apiaries).
Every edit queues a sync entry shown in the top bar; on reconnect the queue flushes.
To go multi-device, point that queue to your backend REST API (the data shape in
`js/store.js` maps 1:1 to tables: users, apiaries, hives, inspections, harvests,
transactions, customers, sales, health, research, quizResults).

## 🗂 Structure

```
index.html            entry point (+ service-worker registration)
css/style.css         honey-amber responsive theme, RTL support
js/i18n.js            EN / FR / AR interface strings
js/store.js           local DB, seed data, offline sync queue, session
js/data.js            Algerian knowledge base (species, diseases, calendar, glossary, quizzes)
js/ai.js              on-device assistant (knowledge base + farm-data analysis)
js/app.js             router + all 17 screens + CRUD modals + charts + exports
sw.js / manifest      PWA offline cache & install manifest
```

## 🔄 Offline cache and updates

The service worker uses **network-first** for every file. When the user is online,
the app loads the newest `index.html`, CSS and JS from the server, and each load
refreshes the offline copy in the cache. When offline, the app uses the cached copy.

- **No cache name bump is needed for normal code changes.** Users get your edits on
their next online load.
- Bump `CACHE` in `sw.js` (for example `sbf-v7` → `sbf-v8`) only when you change the
  `ASSETS` list, remove a file, or want to force all old cached files to be dropped.
- The service worker only runs on `http://localhost` or https. On `file://` the app
  still works, but without the offline cache.

## 🇩🇿 Algerian adaptation

DZD currency · 58 wilayas · *Apis mellifera sahariensis* & *telliana* · citrus
(Blida/Mitidja), rosemary, thyme/mountain, sidr and Saharan honeys · Tell/mountain/
Sahara seasonal calendars · Arabic & French agricultural terminology throughout.

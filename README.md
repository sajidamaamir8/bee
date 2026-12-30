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

Works offline after first load (service worker + localStorage database).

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
- **🗺️ Bee Forage Map (new)** — schematic outline map of Algeria with 12 coloured forage/grazing
  zones (citrus belt, Djurdjura, Aurès, Hodna, steppe, M'Zab, deep Sahara, sidr pockets…).
  Click a zone for its grazing bees (*telliana*/*sahariensis*), honeys, climate and honeybee
  plants; toggle your own apiaries on the map; pick a month to see what's in bloom; full
  honeybee-plants directory (citrus, rosemary, thyme, lavender, chestnut, sidr, date palm…).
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

## 🇩🇿 Algerian adaptation

DZD currency · 58 wilayas · *Apis mellifera sahariensis* & *telliana* · citrus
(Blida/Mitidja), rosemary, thyme/mountain, sidr and Saharan honeys · Tell/mountain/
Sahara seasonal calendars · Arabic & French agricultural terminology throughout.

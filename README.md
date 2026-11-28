# national-statistics-site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/savytech741/national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/savytech741/national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**NaijaStat — Nigeria in Numbers.** An independent explorer of Nigeria's official statistics: population, economy, all 36 states + FCT, health and education — every figure shown with the real published number and its source. It runs in a browser from static files, makes no network request at all, and works on desktop and on a phone.

- **Overview** — headline indicators, population growth since 1963, GDP 2015–2023, what the economy is made of.
- **Population** — age structure, census history, the ten most populous states.
- **Economy** — GDP total vs per person (switchable chart), inflation and growth 2020–2024, trade in 2024, sector shares.
- **States** — every state searchable and sortable, with a CSV download and a head-to-head state comparison.
- **Health & Education** — life expectancy, mortality, literacy, out-of-school children.
- **Data & Sources** — every figure traced to its publisher: NPC, NBS, World Bank, UN, WHO, UNAIDS, UNICEF, UNESCO, OPEC.

Numbers are shown exactly as published — state populations are the 2006 Census Final Results (gazetted 2009); national series are World Bank / NBS / UN as labelled. This site estimates nothing.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand the entry in (copies `app/` + `screenshots/` to the output dir and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later. Screenshots are real renders of the site's own code — see `shots.json` for the views and viewports (`node shots.mjs`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=5q4p9tz4&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>

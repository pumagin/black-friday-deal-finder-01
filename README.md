# Black Friday Deal Finder 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/pumagin/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/pumagin/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static site of real, checked Black Friday and Cyber Monday deals. 29 deals checked on 28 November 2026 across 7 stores, totalling $9,436 in savings, deepest discount 68%. Plain static files in `app/` (index.html, styles.css, ES modules for deal data, verdict math and rendering) with no build step and no network loads. Each deal links to the store's own search for the product name, as disclosed on the site.

`main.ts` (Node 22, standard library only) hands the site in: it copies `app/` and `screenshots/` into the output directory and writes `dossier.json` there with the vendored make.fun library, which the scorer re-derives byte for byte from the same files.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=z9221bm1&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>

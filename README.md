# Honest Friday — Black Friday deals, checked

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/bingx12/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/bingx12/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder with 40 real deals from
Amazon, Walmart, Best Buy and Target. Every price was read on 27 Nov 2026 at
the named store or in a deals roundup that names the store, and every deal
carries an honest verdict — NEW LOW, STRONG DEAL, GOOD DEAL or MODEST CUT —
with the reason written out.

## What it does

- Search across all 40 deals, filter by category, store and minimum discount,
  toggle “New lows only”, sort by biggest discount, most dollars saved,
  lowest price, or new lows first.
- Every deal card shows the product, store, sale price, usual price, discount,
  dollars saved, when the price was checked and where it was read, plus a link
  to the product at the store.
- Deal pages add the full fact sheet, the verdict's reasoning, and — where the
  same product was found at another store — a price comparison across stores
  (AirPods Pro 3, Kindle Paperwhite).
- Fully static: `app/` runs from any static server with no network request,
  on desktop and on a phone.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts`. Screenshots are real renders of the site
(three desktop, one phone) taken with Playwright; `shots.json` lists them.

## How the deals were checked

Prices were read on 27 Nov 2026 from the stores themselves via their
Black Friday listings and from deals roundups that name the store (SVR Deals,
Tom's Guide, TechRadar, TechResearchOnline, DealNews, Benzinga via
TradingView, Neeshu). “Usually” is the store's list price. A deal whose
was-price does not hold up is labelled MODEST CUT and judged by the price
you actually pay. Prices change and stock runs out — verify at checkout.

---

Built for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).
If you build on make.fun, use my referral link: https://make.fun/r/k6eq9xtw

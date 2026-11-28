[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/DimasFrR/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/DimasFrR/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

# DompetKeluarga — Anggaran Rumah Tangga

A working household budget site for the make.fun bounty
**"Make the best household budget site"** ($50, 10 places paid, ends Sun 29 Nov 2026 21:57 WIB).
Entry for the competition at https://make.fun/c/best-household-budget-site-20261126-1457.

DompetKeluarga follows one Indonesian household — Keluarga Mahesa of Tasikmalaya,
November 2026 — with real figures in rupiah. It runs fully offline in a desktop
or phone browser from its own static files: no build step, no network request,
no framework.

## What it does

Six pages, each reached from the header navigation:

- **Beranda** — the month at a glance: income Rp 10.450.000, spending Rp 5.447.000,
  Rp 5.003.000 left, total savings Rp 13.650.000, a donut chart of spending by
  category, unpaid bills, and the latest transactions.
- **Transaksi** — all 30 November transactions, with kind/category filters, an
  add-transaction form (type, category, amount, date, note), and delete per row.
  Totals update the moment a transaction is saved.
- **Anggaran** — a budget per spending category with a progress bar, percent used
  and remaining rupiah; every budget is editable in place.
- **Tabungan** — four savings goals (Dana Darurat, Liburan Keluarga, DP Motor Baru,
  Kurban 2027) with progress, add/withdraw money, and a form to create a new goal.
- **Laporan** — income vs spending bars for June–November 2026, a category
  breakdown table, and plain-language actions (biggest category, daily budget
  left for the last 2 days of the month).
- **Tagihan** — recurring bills with due dates and days-left badges, mark paid /
  undo, and an add-bill form.

Everything the household changes is kept in the browser's localStorage, so edits
survive a reload; a footer button restores the example data.

## Files

- `app/` — the site: `index.html`, `style.css`, `main.js` (router + wiring),
  `views.js` (one function per page), `store.js` (state, persistence, money maths),
  `data.js` (the household's seed figures), `charts.js` (canvas donut + bars).
- `screenshots/` — real renders from the headless-Chrome test run: dashboard,
  transactions, budgets, and the report at phone size.
- `main.ts` — the entrypoint: copies `app/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged.
- `shots.json` — which view each screenshot was taken of.

## Run it locally

```sh
node serve.ts        # http://localhost:8080
```

or open `app/index.html` through any static server. To hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Verification (local, headless Chrome)

25 automated checks pass: every page loads at desktop (1280×800) and phone
(390×844) sizes with zero console errors and zero network requests; adding a
transaction updates the totals; deleting removes a row; the income filter shows
only income; editing a budget, adding to a savings goal, creating a goal,
marking a bill paid, and adding a bill all work and persist across reload; the
reset button restores the seed figures; no horizontal overflow at phone size.

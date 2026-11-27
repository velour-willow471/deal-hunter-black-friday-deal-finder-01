[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/velour-willow471/deal-hunter-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/velour-willow471/deal-hunter-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Deal Hunter — Real Black Friday Deals, Checked Today

A static deal-finder site of **28 real Black Friday and Cyber Monday deals**,
each found and price-checked by hand on Black Friday, 27 November 2026.
Every deal shows its product, store, store link, sale price, usual price,
discount, and when the price was checked — plus an honest verdict on whether
it is really a deal (new low, strong price, first discount, or routine sale).

## What is on the board

| | |
|---|---|
| **28 deals** | across Audio, Computing, Wearables, TVs, Gaming, Home, Kitchen, Smart home, Toys and Streaming |
| **5 stores** | Amazon, Best Buy, Target, Walmart, Disney+ |
| **3 new lows** | Dyson V9 Motorbar ($269.99), Beats Studio Pro ($99), LEGO Mini Bonsai Trees ($44.99) |
| **$3,184** | total savings if you bought one of each |

Search, filter by category, store and minimum discount, sort by saving,
discount or price, and open any deal's own page for the full check notes and
the cross-store price where the same product was verified cheaper elsewhere
(for example AirPods Pro 3 at Target, the Switch 2 bundle at Walmart).

## How each price was verified

Every price was read on 27 November 2026 (06:30–07:05 UTC) from a deals
source that names the store — CNN Underscored, Tom's Guide, TechRadar,
neeshu, Flash Deal Feed, 2nd Shift, SVR Deals, 9to5Google, Clark Deals and
others — and each deal card names its source. Where two sources disagreed
(for example AirPods Pro 3, $149 earlier in the week vs $179 on the day),
the board lists the price the most recent check showed and says so on the
card. Prices can change and stock can run out; confirm at the store before
you buy.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

No build step, no network requests: the site is plain static files under
`app/` (`index.html`, `style.css`, and ES modules `deals.js`, `filters.js`,
`render.js`, `main.js`). Store links open the store's own search for the
exact product.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library.

## License

MIT — see [LICENSE](LICENSE).

# Price-Check 🥤

Watch your favorite Walmart sodas and get a **push notification on your phone**
the moment one drops to (or below) a price you set — with a **one-tap link that
adds everything to your Walmart+ cart**.

Walmart soda multipacks swing in price ~2x seemingly at random. This catches the dips.

## How it works

```
GitHub Actions (cron, twice daily)
        │
        ▼
   run.py ──► SerpApi ──► current Walmart prices
        │
        ├─ keep items in stock AND at/below your threshold
        ├─ dedup (only NEW drops, not the same low price every run)
        │
        ▼
   Pushover ──► 📲 one notification, one combined "add all to cart" link
```

- **Price data:** [SerpApi](https://serpapi.com/walmart-product-api), scoped to
  **your local store** via `store_id` so prices match your Walmart+ delivery
  (direct scraping doesn't work — Walmart's anti-bot is ~9/10 and blocks cloud IPs).
- **Notifications:** [Pushover](https://pushover.net) — reliable phone push with
  a tappable action button.
- **Scheduling:** GitHub Actions cron — runs in the cloud, free, even when your
  computer is off.

## One-time setup

### 1. Get your keys

| Secret | Where to get it |
| --- | --- |
| `SERPAPI_KEY` | Sign up at [serpapi.com](https://serpapi.com), copy your key from [API Key](https://serpapi.com/manage-api-key). Free tier ≈ 250 lookups/month. |
| `PUSHOVER_USER` | Install the Pushover app ($5 one-time, iOS/Android), your **user key** is on your [dashboard](https://pushover.net). |
| `PUSHOVER_TOKEN` | Create an application at [pushover.net/apps/build](https://pushover.net/apps/build) (name it "Price-Check"), copy its **API token**. |

### 2. Set your local store (important!)

Walmart prices are **store-specific**, and Walmart+ delivery is priced at your
*local* store — not the generic walmart.com online price. So set your store number
in [`config.yaml`](config.yaml):

```yaml
settings:
  store_id: "3520"   # ← your local Walmart store number
```

**Finding your `store_id`:** on walmart.com, set your store / delivery address,
then open your store's page. The number in the URL is it:

```
https://www.walmart.com/store/3520-anytown-st
                              ^^^^  ← store_id
```

Without a `store_id` the tool still runs, but prices reflect Walmart's national
online price and won't match what you'd actually pay for delivery. Each run logs
which store the price came from so you can confirm it's yours.

### 3. Pick your favorites

Edit [`config.yaml`](config.yaml). For each soda you want to watch:

```yaml
favorites:
  - name: "Dr Pepper 12pk cans"
    item_id: "16919272"     # the number at the END of the product URL
    threshold: 6.48         # alert when price is <= this
    quantity: 2             # how many to add to the cart (optional)
```

**Finding the `item_id`:** open the product on walmart.com and look at the URL —
it's the number at the end:

```
https://www.walmart.com/ip/Dr-Pepper-Soda-12-fl-oz-Cans-12-Pack/16919272
                                                                 ^^^^^^^^  ← item_id
```

### 4. Add the secrets to GitHub

In this repo: **Settings → Secrets and variables → Actions → New repository secret**,
and add `SERPAPI_KEY`, `PUSHOVER_TOKEN`, and `PUSHOVER_USER`.

### 5. Turn it on

The workflow ([`.github/workflows/price-check.yml`](.github/workflows/price-check.yml))
runs automatically twice a day. To test it now, go to **Actions → Price Check →
Run workflow**. If any favorite is below its threshold, your phone buzzes.

## Running locally

```bash
pip install -r requirements.txt
cp .env.example .env          # fill in your three keys
python run.py --dry-run -v    # check prices, print deals, send NOTHING
python run.py                 # real run: sends a notification if there's a deal
```

`--dry-run` only needs `SERPAPI_KEY` and never notifies or writes state — handy
for confirming your item IDs and thresholds.

## Tuning the schedule (and staying free)

SerpApi's free tier is ~**250 lookups/month**. Each favorite costs one lookup per run:

```
lookups/month = (number of favorites) × (runs per day) × 30
```

The default is **twice daily** (`cron: "0 13,23 * * *"` in the workflow, times are
UTC). Examples:

| Favorites | Runs/day | Lookups/month | Free tier? |
| --- | --- | --- | --- |
| 4 | 2 | 240 | ✅ |
| 5 | 2 | 300 | ⚠️ slightly over |
| 4 | 3 | 360 | ❌ needs paid ($25/mo) |

Edit the `cron:` line to change frequency. [crontab.guru](https://crontab.guru) helps.

## The cart link

Deals produce a link like:

```
https://affil.walmart.com/cart/addToCart?items=16919272|2,10450114|1
```

Tapping it (signed into Walmart+) drops all the deal items into your cart at their
configured quantities. The final checkout tap is left to you — by design.

## Notes & limits

- **Dedup:** once alerted, an item stays quiet until it either climbs back above
  your threshold (re-arms) or drops another `realert_drop` dollars lower
  (`settings.realert_drop`, default `$0.50`). Prevents nagging.
- **State** lives in `state.json`, persisted between Actions runs via the cache.
- **No auto-checkout / no login automation** — the workflow only reads prices and
  builds a cart link. Safe and within Walmart's normal flow.
- Prices/stock come from a third party (SerpApi); occasional gaps are logged and
  skipped rather than crashing the run.

## Project layout

```
run.py                       # entry point (--dry-run, --config, --state, -v)
config.yaml                  # your favorites + thresholds
pricecheck/
  config.py                  # load + validate config and secrets
  providers.py               # PriceProvider interface + SerpApiProvider
  cart.py                    # build the Walmart add-to-cart link
  notify.py                  # Pushover
  state.py                   # dedup state
  runner.py                  # orchestration
tests/                       # pytest suite (no network calls)
.github/workflows/
  price-check.yml            # the scheduled job
  tests.yml                  # CI: run tests on push
```

## Running the tests

```bash
pip install -r requirements.txt pytest
pytest -q
```

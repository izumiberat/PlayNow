# Play Now counter (Cloudflare Worker + D1)

Counts, anonymously, for the website and the Android/iPhone apps:
- which ideas families mark "On l'a fait", per country;
- how many families keep an idea, book or game as a favourite (💛), as one total per item.

No IP, no user id, no cookie, no time of individual taps.

## One-time setup (from Izumi's PC, in this `counter` folder)

    npx.cmd wrangler d1 create playnow-counter
    (paste the database_id it prints into wrangler.toml)
    npx.cmd wrangler d1 execute playnow-counter --remote --file=schema.sql
    npx.cmd wrangler deploy

The Worker answers at https://playnow-counter.izutech-pau.workers.dev
- `GET /top`: totals since the start, ideas by continent (only ideas with 3+ plays).
- `GET /hearts`: 💛 totals (only items saved by 5+ families).

## Redeploy after a code change

    git pull
    cd counter
    npx.cmd wrangler d1 execute playnow-counter --remote --file=schema.sql   (only if schema.sql changed; safe to repeat)
    npx.cmd wrangler deploy

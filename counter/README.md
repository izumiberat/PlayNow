# Play Now counter (Cloudflare Worker + D1)

Counts, anonymously, which ideas families mark "On l'a fait" on play.izutech.fr, per country.
No IP, no user id, no cookie, no time of individual plays. Android app plays are not counted.

## One-time setup (from Izumi's PC, in this `counter` folder)

    npx.cmd wrangler d1 create playnow-counter
    (paste the database_id it prints into wrangler.toml)
    npx.cmd wrangler d1 execute playnow-counter --remote --file=schema.sql
    npx.cmd wrangler deploy

The Worker answers at https://playnow-counter.izutech-pau.workers.dev
- `GET /top`: totals since the start, ideas by continent (only ideas with 3+ plays).

## Redeploy after a code change

    git pull
    cd counter
    npx.cmd wrangler deploy

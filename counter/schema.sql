-- One row per (idea, country). No IP, no user id, no time of play:
-- only a running total and the day the row was first seen.
CREATE TABLE IF NOT EXISTS plays (
  k TEXT NOT NULL,          -- idea key, e.g. "6-8:n612" (activity) or "m:rire" (moment)
  country TEXT NOT NULL,    -- 2-letter country from Cloudflare, "XX" if unknown
  continent TEXT NOT NULL,  -- EU, NA, SA, AS, AF, OC, AN or "XX"
  n INTEGER NOT NULL DEFAULT 0,
  first_day TEXT NOT NULL,
  PRIMARY KEY (k, country)
);

-- One row per idea, book or game: how many devices keep it as a favourite.
-- Not even the country is stored, only the running total.
CREATE TABLE IF NOT EXISTS hearts (
  k TEXT PRIMARY KEY,       -- "a:3002" (activity), "b:gruffalo" (book, film, show) or "g:uno" (board game)
  n INTEGER NOT NULL DEFAULT 0
);

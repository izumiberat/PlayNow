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

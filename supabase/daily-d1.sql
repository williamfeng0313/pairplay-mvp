CREATE TABLE IF NOT EXISTS daily_pairs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  owner TEXT NOT NULL,
  first_reply TEXT NOT NULL,
  partner TEXT,
  second_reply TEXT,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS daily_pairs_expiry ON daily_pairs(expires);

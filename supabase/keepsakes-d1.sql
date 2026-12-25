CREATE TABLE IF NOT EXISTS open_letters (
 id TEXT PRIMARY KEY, occasion INTEGER NOT NULL, sealed TEXT NOT NULL,
 opens INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS letter_expiry ON open_letters(expires);
CREATE TABLE IF NOT EXISTS lantern_rooms (
 id TEXT PRIMARY KEY, captain TEXT NOT NULL, keeper TEXT,
 seed INTEGER NOT NULL, stage INTEGER NOT NULL DEFAULT 0,
 ready_a INTEGER NOT NULL DEFAULT 0, ready_b INTEGER NOT NULL DEFAULT 0,
 started INTEGER, finished INTEGER, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS lantern_expiry ON lantern_rooms(expires);

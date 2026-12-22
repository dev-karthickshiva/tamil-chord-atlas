CREATE TABLE IF NOT EXISTS song_requests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  film TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  day TEXT NOT NULL,
  ip_key TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS song_requests_by_day_ip ON song_requests(day, ip_key);
CREATE INDEX IF NOT EXISTS song_requests_recent ON song_requests(created_at DESC);

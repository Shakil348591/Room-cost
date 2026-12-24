CREATE TABLE IF NOT EXISTS room_accounts (
  room_key TEXT PRIMARY KEY,
  room_name TEXT NOT NULL,
  room_id TEXT NOT NULL UNIQUE,
  owner_uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  pending_email TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS request_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  client_key TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS request_attempts_lookup
ON request_attempts(action, client_key, created_at);

CREATE TABLE IF NOT EXISTS submissions(id TEXT PRIMARY KEY, digest TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('claimed','sent')), created_at INTEGER NOT NULL, day TEXT NOT NULL, ip_key TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS submissions_created_at ON submissions(created_at);
CREATE INDEX IF NOT EXISTS submissions_day_ip ON submissions(day,ip_key);

CREATE TABLE IF NOT EXISTS confirmations(id TEXT PRIMARY KEY, day TEXT NOT NULL, email_key TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(day,email_key));
CREATE INDEX IF NOT EXISTS confirmations_created_at ON confirmations(created_at);

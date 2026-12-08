CREATE TABLE program (key TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE audience (id TEXT PRIMARY KEY, visitor TEXT NOT NULL, visit TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, ts INTEGER NOT NULL, seconds INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX audience_time ON audience(ts);
--> statement-breakpoint
CREATE INDEX audience_frequency ON audience(visitor, ts);
--> statement-breakpoint
ALTER TABLE messages ADD COLUMN editorial INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE INDEX message_time ON messages(ts);

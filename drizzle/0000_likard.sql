CREATE TABLE messages (
  id INTEGER PRIMARY KEY,
  parent INTEGER REFERENCES messages(id),
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  ts INTEGER NOT NULL,
  ip TEXT NOT NULL,
  ikey TEXT NOT NULL UNIQUE,
  deleted INTEGER NOT NULL DEFAULT 0,
  edited INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE settings (
  id INTEGER PRIMARY KEY,
  json TEXT NOT NULL,
  ts INTEGER NOT NULL,
  who TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE hits (ip TEXT NOT NULL, ts INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX hits_ip_ts ON hits (ip, ts);
--> statement-breakpoint
CREATE TABLE admin (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  hash TEXT NOT NULL,
  ts INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE login_hits (ip TEXT NOT NULL, ts INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX login_hits_ip_ts ON login_hits (ip, ts);

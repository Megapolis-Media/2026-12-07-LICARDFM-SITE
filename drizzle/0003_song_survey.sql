CREATE TABLE song_survey (
  request_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  title_key TEXT NOT NULL
);
CREATE INDEX song_survey_title ON song_survey(title_key);

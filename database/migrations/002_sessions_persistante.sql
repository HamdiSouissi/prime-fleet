-- Prime Fleet — Migration 002 : distinction entre session persistante (30 j) et session courte (12 h).
ALTER TABLE sessions
  ADD COLUMN persistante TINYINT(1) NOT NULL DEFAULT 1 AFTER csrf_token;

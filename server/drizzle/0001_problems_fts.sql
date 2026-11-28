-- Full-text index over problems (IMPLEMENTATION.md §6 "FTS"). rowid = problems.id.
-- Kept in sync by services/search.ts; filled on the next server start (count mismatch → rebuild).
CREATE VIRTUAL TABLE `problems_fts` USING fts5(
  title,
  key_insight,
  notes_md,
  solutions_text,
  tokenize = 'unicode61 remove_diacritics 2'
);

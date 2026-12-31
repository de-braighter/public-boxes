-- A migration that waits for a table makes every later query wait behind it. Better that the release fails.
set lock_timeout = '2s';

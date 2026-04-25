-- Run this first to check current column types in your DB.
-- If user_id shows as 'uuid' instead of 'text', the hotfix hasn't applied yet.

SELECT
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name IN ('session_history', 'bookmarks', 'companions')
  AND column_name IN ('user_id', 'author')
ORDER BY table_name, column_name;

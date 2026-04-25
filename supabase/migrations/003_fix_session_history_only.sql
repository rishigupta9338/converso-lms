-- Minimal fix for session_history.user_id UUID → TEXT
-- This is the only column causing the runtime crash.
-- Run each block separately if the full script fails.

-- Block 1: Drop policies on session_history
DROP POLICY IF EXISTS "Users can view their own sessions"   ON session_history;
DROP POLICY IF EXISTS "Users can insert their own sessions" ON session_history;

-- Block 2: Drop index and alter the column
DROP INDEX IF EXISTS idx_session_history_user_id;
ALTER TABLE session_history ALTER COLUMN user_id TYPE TEXT;

-- Block 3: Recreate index and policies
CREATE INDEX IF NOT EXISTS idx_session_history_user_id ON session_history(user_id);

CREATE POLICY "Users can view their own sessions"
    ON session_history FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON session_history FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

-- Verify: should show 'text' for user_id
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'session_history' AND column_name = 'user_id';

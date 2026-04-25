-- FINAL FIX: Drop every policy that touches session_history.user_id
-- (directly on session_history OR via JOIN from other tables),
-- alter the column, then recreate everything.

-- ── Step 1: Drop all dependent policies ──────────────────────

-- Direct policies on session_history
DROP POLICY IF EXISTS "Users can view their own sessions"   ON session_history;
DROP POLICY IF EXISTS "Users can insert their own sessions" ON session_history;

-- Policies on OTHER tables that JOIN on session_history.user_id
DROP POLICY IF EXISTS "Users can view their own transcripts"   ON session_transcripts;
DROP POLICY IF EXISTS "Users can insert their own transcripts" ON session_transcripts;
DROP POLICY IF EXISTS "Users can view their own quizzes"       ON quizzes;

-- ── Step 2: Drop affected index ───────────────────────────────

DROP INDEX IF EXISTS idx_session_history_user_id;

-- ── Step 3: Alter the column type ────────────────────────────

ALTER TABLE session_history ALTER COLUMN user_id TYPE TEXT;

-- ── Step 4: Recreate index ────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_session_history_user_id ON session_history(user_id);

-- ── Step 5: Recreate all dropped policies ─────────────────────

CREATE POLICY "Users can view their own sessions"
    ON session_history FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON session_history FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can view their own transcripts"
    ON session_transcripts FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM session_history sh
            WHERE sh.id = session_transcripts.session_id
              AND sh.user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can insert their own transcripts"
    ON session_transcripts FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM session_history sh
            WHERE sh.id = session_transcripts.session_id
              AND sh.user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can view their own quizzes"
    ON quizzes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM session_history sh
            WHERE sh.id = quizzes.session_id
              AND sh.user_id = auth.uid()::text
        )
    );

-- ── Verify: should return 'text' ──────────────────────────────

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'session_history' AND column_name = 'user_id';

-- ============================================================
-- HOTFIX 002 v2: UUID → TEXT for user_id / author columns
-- Must drop RLS policies before altering, then recreate them.
-- ============================================================

-- ── 1. Drop all policies that reference user_id / author ─────

DROP POLICY IF EXISTS "Companions are publicly readable"    ON companions;
DROP POLICY IF EXISTS "Authors can insert companions"       ON companions;
DROP POLICY IF EXISTS "Authors can update their companions" ON companions;
DROP POLICY IF EXISTS "Authors can delete their companions" ON companions;

DROP POLICY IF EXISTS "Users can view their own sessions"   ON session_history;
DROP POLICY IF EXISTS "Users can insert their own sessions" ON session_history;

DROP POLICY IF EXISTS "Users can view their own bookmarks"   ON bookmarks;
DROP POLICY IF EXISTS "Users can manage their own bookmarks" ON bookmarks;

DROP POLICY IF EXISTS "Users can view their own transcripts"   ON session_transcripts;
DROP POLICY IF EXISTS "Users can insert their own transcripts" ON session_transcripts;

DROP POLICY IF EXISTS "Users can manage their own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can view their own quizzes"    ON quizzes;

-- ── 2. Drop affected indexes ──────────────────────────────────

DROP INDEX IF EXISTS idx_session_history_user_id;
DROP INDEX IF EXISTS idx_bookmarks_user_id;
DROP INDEX IF EXISTS idx_companions_author;
DROP INDEX IF EXISTS idx_user_progress_user_id;

-- ── 3. Alter column types (Clerk IDs are TEXT, not UUID) ──────

ALTER TABLE session_history  ALTER COLUMN user_id  TYPE TEXT USING user_id::text;
ALTER TABLE bookmarks        ALTER COLUMN user_id  TYPE TEXT USING user_id::text;
ALTER TABLE companions       ALTER COLUMN author   TYPE TEXT USING author::text;

-- ── 4. Recreate indexes ───────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_session_history_user_id ON session_history(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id       ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_companions_author       ON companions(author);

-- ── 5. Recreate all RLS policies ─────────────────────────────

-- companions
CREATE POLICY "Companions are publicly readable"
    ON companions FOR SELECT USING (true);

CREATE POLICY "Authors can insert companions"
    ON companions FOR INSERT
    WITH CHECK (auth.uid()::text = author);

CREATE POLICY "Authors can update their companions"
    ON companions FOR UPDATE
    USING (auth.uid()::text = author);

CREATE POLICY "Authors can delete their companions"
    ON companions FOR DELETE
    USING (auth.uid()::text = author);

-- session_history
CREATE POLICY "Users can view their own sessions"
    ON session_history FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON session_history FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

-- bookmarks
CREATE POLICY "Users can view their own bookmarks"
    ON bookmarks FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can manage their own bookmarks"
    ON bookmarks FOR ALL
    USING (auth.uid()::text = user_id)
    WITH CHECK (auth.uid()::text = user_id);

-- session_transcripts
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

-- user_progress
CREATE POLICY "Users can manage their own progress"
    ON user_progress FOR ALL
    USING (auth.uid()::text = user_id)
    WITH CHECK (auth.uid()::text = user_id);

-- quizzes
CREATE POLICY "Users can view their own quizzes"
    ON quizzes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM session_history sh
            WHERE sh.id = quizzes.session_id
              AND sh.user_id = auth.uid()::text
        )
    );

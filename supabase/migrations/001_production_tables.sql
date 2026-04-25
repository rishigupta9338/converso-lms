-- ============================================================
-- Migration 001 — Full schema bootstrap (v2 — idempotent)
-- Clerk user IDs are plain strings (e.g. "user_abc123"), NOT UUIDs.
-- All user_id columns are TEXT, not UUID.
--
-- Safe to run on a fresh project OR after a partial run.
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- ── 1. Core tables ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS companions (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT        NOT NULL,
    subject     TEXT        NOT NULL,
    topic       TEXT        NOT NULL,
    voice       TEXT        NOT NULL,
    style       TEXT        NOT NULL,
    duration    INT         NOT NULL DEFAULT 15,
    author      TEXT        NOT NULL,   -- Clerk user ID (TEXT, not UUID)
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS session_history (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id  UUID        REFERENCES companions(id) ON DELETE CASCADE,
    user_id       TEXT        NOT NULL,  -- Clerk user ID (TEXT, not UUID)
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookmarks (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id  UUID        REFERENCES companions(id) ON DELETE CASCADE,
    user_id       TEXT        NOT NULL,  -- Clerk user ID (TEXT, not UUID)
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (companion_id, user_id)
);

-- ── 2. Fix existing tables if user_id was accidentally set to UUID ─
-- These are safe no-ops if the columns are already TEXT.

DO $$
BEGIN
    -- Fix session_history.user_id if it's uuid type
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'session_history'
          AND column_name = 'user_id'
          AND data_type = 'uuid'
    ) THEN
        ALTER TABLE session_history ALTER COLUMN user_id TYPE TEXT USING user_id::text;
    END IF;

    -- Fix bookmarks.user_id if it's uuid type
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'bookmarks'
          AND column_name = 'user_id'
          AND data_type = 'uuid'
    ) THEN
        ALTER TABLE bookmarks ALTER COLUMN user_id TYPE TEXT USING user_id::text;
    END IF;

    -- Fix companions.author if it's uuid type
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'companions'
          AND column_name = 'author'
          AND data_type = 'uuid'
    ) THEN
        ALTER TABLE companions ALTER COLUMN author TYPE TEXT USING author::text;
    END IF;
END $$;

-- ── 3. New production tables ──────────────────────────────────

CREATE TABLE IF NOT EXISTS session_transcripts (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id       UUID        REFERENCES session_history(id) ON DELETE CASCADE,
    messages         JSONB       NOT NULL DEFAULT '[]',
    summary          TEXT,
    key_learnings    TEXT[]      DEFAULT '{}',
    duration_seconds INT,
    created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_progress (
    user_id         TEXT        NOT NULL,  -- Clerk user ID (TEXT)
    subject         TEXT        NOT NULL,
    total_minutes   INT         DEFAULT 0,
    session_count   INT         DEFAULT 0,
    xp              INT         DEFAULT 0,
    streak_days     INT         DEFAULT 0,
    last_session_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, subject)
);

CREATE TABLE IF NOT EXISTS quizzes (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    companion_id UUID        REFERENCES companions(id) ON DELETE CASCADE,
    session_id   UUID        REFERENCES session_history(id) ON DELETE SET NULL,
    questions    JSONB       NOT NULL DEFAULT '[]',
    created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── 4. Indexes ────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_companions_author
    ON companions(author);

CREATE INDEX IF NOT EXISTS idx_session_history_user_id
    ON session_history(user_id);

CREATE INDEX IF NOT EXISTS idx_session_history_created_at
    ON session_history(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id
    ON bookmarks(user_id);

CREATE INDEX IF NOT EXISTS idx_session_transcripts_session_id
    ON session_transcripts(session_id);

CREATE INDEX IF NOT EXISTS idx_user_progress_user_id
    ON user_progress(user_id);

-- ── 5. Row Level Security ─────────────────────────────────────

ALTER TABLE companions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_history      ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_transcripts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress        ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes              ENABLE ROW LEVEL SECURITY;

-- ── companions ────────────────────────────────────────────────

DROP POLICY IF EXISTS "Companions are publicly readable"    ON companions;
DROP POLICY IF EXISTS "Authors can insert companions"       ON companions;
DROP POLICY IF EXISTS "Authors can update their companions" ON companions;
DROP POLICY IF EXISTS "Authors can delete their companions" ON companions;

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

-- ── session_history ───────────────────────────────────────────

DROP POLICY IF EXISTS "Users can view their own sessions"   ON session_history;
DROP POLICY IF EXISTS "Users can insert their own sessions" ON session_history;

CREATE POLICY "Users can view their own sessions"
    ON session_history FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON session_history FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

-- ── bookmarks ─────────────────────────────────────────────────

DROP POLICY IF EXISTS "Users can view their own bookmarks"   ON bookmarks;
DROP POLICY IF EXISTS "Users can manage their own bookmarks" ON bookmarks;

CREATE POLICY "Users can view their own bookmarks"
    ON bookmarks FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can manage their own bookmarks"
    ON bookmarks FOR ALL
    USING (auth.uid()::text = user_id)
    WITH CHECK (auth.uid()::text = user_id);

-- ── session_transcripts ───────────────────────────────────────

DROP POLICY IF EXISTS "Users can view their own transcripts"   ON session_transcripts;
DROP POLICY IF EXISTS "Users can insert their own transcripts" ON session_transcripts;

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

-- ── user_progress ─────────────────────────────────────────────

DROP POLICY IF EXISTS "Users can manage their own progress" ON user_progress;

CREATE POLICY "Users can manage their own progress"
    ON user_progress FOR ALL
    USING (auth.uid()::text = user_id)
    WITH CHECK (auth.uid()::text = user_id);

-- ── quizzes ───────────────────────────────────────────────────

DROP POLICY IF EXISTS "Users can view their own quizzes" ON quizzes;

CREATE POLICY "Users can view their own quizzes"
    ON quizzes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM session_history sh
            WHERE sh.id = quizzes.session_id
              AND sh.user_id = auth.uid()::text
        )
    );

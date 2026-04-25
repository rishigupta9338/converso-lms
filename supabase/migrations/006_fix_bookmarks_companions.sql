-- Fix bookmarks.user_id and companions.author from UUID to TEXT
-- Same pattern as session_history — drop dependent policies, alter, recreate.

-- ── bookmarks ─────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view their own bookmarks"   ON bookmarks;
DROP POLICY IF EXISTS "Users can manage their own bookmarks" ON bookmarks;
DROP INDEX IF EXISTS idx_bookmarks_user_id;

ALTER TABLE bookmarks ALTER COLUMN user_id TYPE TEXT;

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE POLICY "Users can view their own bookmarks"  ON bookmarks FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can manage their own bookmarks" ON bookmarks FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- ── companions.author ─────────────────────────────────────────
-- The companions policies reference auth.uid()::text = author
-- where author might still be UUID type
DROP POLICY IF EXISTS "Companions are publicly readable"    ON companions;
DROP POLICY IF EXISTS "Authors can insert companions"       ON companions;
DROP POLICY IF EXISTS "Authors can update their companions" ON companions;
DROP POLICY IF EXISTS "Authors can delete their companions" ON companions;
DROP INDEX IF EXISTS idx_companions_author;

ALTER TABLE companions ALTER COLUMN author TYPE TEXT;

CREATE INDEX IF NOT EXISTS idx_companions_author ON companions(author);
CREATE POLICY "Companions are publicly readable"    ON companions FOR SELECT USING (true);
CREATE POLICY "Authors can insert companions"       ON companions FOR INSERT WITH CHECK (auth.uid()::text = author);
CREATE POLICY "Authors can update their companions" ON companions FOR UPDATE USING (auth.uid()::text = author);
CREATE POLICY "Authors can delete their companions" ON companions FOR DELETE USING (auth.uid()::text = author);

-- ── Verify ────────────────────────────────────────────────────
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE (table_name = 'bookmarks' AND column_name = 'user_id')
   OR (table_name = 'companions' AND column_name = 'author')
ORDER BY table_name;

-- Reload PostgREST cache
NOTIFY pgrst, 'reload schema';

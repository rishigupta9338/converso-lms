-- Force PostgREST to reload its schema cache immediately.
-- Run this after any column type change so the API reflects the new type.
NOTIFY pgrst, 'reload schema';

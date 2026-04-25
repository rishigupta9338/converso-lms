'use server';

import { auth } from "@clerk/nextjs/server";
import { createSupabaseClient } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { subjects } from "@/constants";

// ── Companion CRUD ─────────────────────────────────────────────────────────────

export const createCompanion = async (formData: CreateCompanion) => {
    const { userId: author } = await auth();
    if (!author) throw new Error('Unauthorized');

    // Sanitize: subject must be from the allowed list
    if (!subjects.includes(formData.subject as typeof subjects[number])) {
        throw new Error('Invalid subject');
    }

    const supabase = createSupabaseClient();

    const { data, error } = await supabase
        .from('companions')
        .insert({ ...formData, author })
        .select();

    if (error || !data) throw new Error(error?.message || 'Failed to create a companion');

    return data[0];
};

export const getAllCompanions = async ({ limit = 10, page = 1, subject, topic }: GetAllCompanions) => {
    const supabase = createSupabaseClient();

    let query = supabase.from('companions').select();

    if (subject && topic) {
        query = query.ilike('subject', `%${subject}%`)
            .or(`topic.ilike.%${topic}%,name.ilike.%${topic}%`);
    } else if (subject) {
        query = query.ilike('subject', `%${subject}%`);
    } else if (topic) {
        query = query.or(`topic.ilike.%${topic}%,name.ilike.%${topic}%`);
    }

    query = query.range((page - 1) * limit, page * limit - 1);

    const { data: companions, error } = await query;

    if (error) throw new Error(error.message);

    return companions;
};

export const getCompanion = async (id: string) => {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase
        .from('companions')
        .select()
        .eq('id', id);

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error('Companion not found');

    return data[0];
};

// ── Session History ────────────────────────────────────────────────────────────

export const addToSessionHistory = async (companionId: string) => {
    const { userId } = await auth();
    if (!userId) throw new Error('Unauthorized');

    const supabase = createSupabaseClient();
    const { data, error } = await supabase.from('session_history')
        .insert({
            companion_id: companionId,
            user_id: userId,
        })
        .select();

    if (error) throw new Error(error.message);

    return data?.[0];
};

/**
 * Saves the full transcript + AI-generated summary for a completed session.
 * The session_id comes from addToSessionHistory's returned row.
 */
export const saveSessionTranscript = async (
    sessionId: string,
    messages: { role: string; content: string }[],
    summary?: string,
    keyLearnings?: string[],
    durationSeconds?: number,
) => {
    const { userId } = await auth();
    if (!userId) throw new Error('Unauthorized');

    const supabase = createSupabaseClient();
    const { error } = await supabase.from('session_transcripts').insert({
        session_id: sessionId,
        messages,
        summary: summary ?? null,
        key_learnings: keyLearnings ?? [],
        duration_seconds: durationSeconds ?? null,
    });

    if (error) throw new Error(error.message);
};

/**
 * Fetches the most recent sessions for the currently logged-in user only.
 * Uses `user_id::text` cast to bypass PostgREST schema cache.
 */
export const getRecentSessions = async (limit = 10) => {
    const { userId } = await auth();
    if (!userId) return [];

    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('session_history')
        .select(`companions:companion_id (*)`)
        .filter('user_id::text', 'eq', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) {
        console.warn('[getRecentSessions]', error.message);
        return [];
    }

    return data.map(({ companions }) => companions);
};

export const getUserSessions = async (userId: string, limit = 10) => {
    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('session_history')
        .select(`companions:companion_id (*)`)
        .filter('user_id::text', 'eq', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) {
        console.warn('[getUserSessions]', error.message);
        return [];
    }

    return data.map(({ companions }) => companions);
};

export const getUserCompanions = async (userId: string) => {
    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('companions')
        .select()
        .filter('author::text', 'eq', userId);

    if (error) throw new Error(error.message);

    return data;
};

// ── Permission Gating ──────────────────────────────────────────────────────────

export const newCompanionPermissions = async () => {
    const { userId, has } = await auth();
    if (!userId) return false;

    const supabase = createSupabaseClient();

    let limit = 0;

    if (has({ plan: 'pro' })) {
        return true;
    } else if (has({ feature: '3_companion_limit' })) {
        limit = 3;
    } else if (has({ feature: '10_companion_limit' })) {
        limit = 10;
    }

    // Use count: 'exact' instead of fetching all rows and counting client-side
    const { count, error } = await supabase
        .from('companions')
        .select('id', { count: 'exact', head: true })
        .filter('author::text', 'eq', userId);

    if (error) throw new Error(error.message);

    return (count ?? 0) < limit;
};

// ── Bookmarks ──────────────────────────────────────────────────────────────────

export const addBookmark = async (companionId: string, path: string) => {
    const { userId } = await auth();
    if (!userId) return;

    const supabase = createSupabaseClient();
    const { error } = await supabase.from('bookmarks').insert({
        companion_id: companionId,
        user_id: userId,
    });

    if (error) throw new Error(error.message);

    revalidatePath(path);
};

export const removeBookmark = async (companionId: string, path: string) => {
    const { userId } = await auth();
    if (!userId) return;

    const supabase = createSupabaseClient();
    const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('companion_id', companionId)
        .filter('user_id::text', 'eq', userId);

    if (error) throw new Error(error.message);

    revalidatePath(path);
};

export const getBookmarkedCompanions = async (userId: string) => {
    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('bookmarks')
        .select(`companions:companion_id (*)`)
        .filter('user_id::text', 'eq', userId);

    if (error) {
        console.warn('[getBookmarkedCompanions]', error.message);
        return [];
    }

    return data.map(({ companions }) => companions);
};

// ── User Progress ──────────────────────────────────────────────────────────────

export const getUserProgress = async (userId: string) => {
    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('user_progress')
        .select()
        .filter('user_id::text', 'eq', userId);

    if (error) throw new Error(error.message);

    return data;
};

export const upsertUserProgress = async (
    userId: string,
    subject: string,
    minutesAdded: number,
) => {
    const supabase = createSupabaseClient();

    // Fetch existing progress row
    const { data: existing } = await supabase
        .from('user_progress')
        .select()
        .eq('user_id', userId)
        .eq('subject', subject)
        .maybeSingle();

    const now = new Date().toISOString();

    if (existing) {
        const { error } = await supabase
            .from('user_progress')
            .update({
                total_minutes: (existing.total_minutes ?? 0) + minutesAdded,
                session_count: (existing.session_count ?? 0) + 1,
                last_session_at: now,
            })
            .eq('user_id', userId)
            .eq('subject', subject);

        if (error) throw new Error(error.message);
    } else {
        const { error } = await supabase
            .from('user_progress')
            .insert({
                user_id: userId,
                subject,
                total_minutes: minutesAdded,
                session_count: 1,
                last_session_at: now,
            });

        if (error) throw new Error(error.message);
    }
};
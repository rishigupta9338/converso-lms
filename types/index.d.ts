// ── Enums ──────────────────────────────────────────────────────────────────────

enum Subject {
  maths = "maths",
  language = "language",
  science = "science",
  history = "history",
  coding = "coding",
  geography = "geography",
  economics = "economics",
  finance = "finance",
  business = "business",
}

// ── Companion ──────────────────────────────────────────────────────────────────

type Companion = {
  id: string;
  name: string;
  subject: Subject;
  topic: string;
  voice: string;
  style: string;
  duration: number;
  author: string;
  bookmarked: boolean;
};

interface CreateCompanion {
  name: string;
  subject: string;
  topic: string;
  voice: string;
  style: string;
  duration: number;
}

interface GetAllCompanions {
  limit?: number;
  page?: number;
  subject?: string | string[];
  topic?: string | string[];
}

// ── User ───────────────────────────────────────────────────────────────────────

interface CreateUser {
  email: string;
  name: string;
  image?: string;
  accountId: string;
}

// ── Session ────────────────────────────────────────────────────────────────────

interface SessionHistoryRow {
  id: string;
  companion_id: string;
  user_id: string;
  created_at: string;
}

interface SessionTranscript {
  id: string;
  session_id: string;
  messages: SavedMessage[];
  summary: string | null;
  key_learnings: string[];
  duration_seconds: number | null;
  created_at: string;
}

// ── Messages ──────────────────────────────────────────────────────────────────

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

// ── Vapi message type ─────────────────────────────────────────────────────────

interface Message {
  type: string;
  transcriptType?: "partial" | "final";
  role: "user" | "assistant";
  transcript: string;
}

// ── Component props ───────────────────────────────────────────────────────────

interface CompanionComponentProps {
  companionId: string;
  subject: string;
  topic: string;
  name: string;
  userName: string;
  userImage: string;
  voice: string;
  style: string;
}

interface SearchParams {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface Avatar {
  userName: string;
  width: number;
  height: number;
  className?: string;
}

interface BuildClient {
  key?: string;
  sessionToken?: string;
}

// ── Progress ──────────────────────────────────────────────────────────────────

interface UserProgress {
  user_id: string;
  subject: string;
  total_minutes: number;
  session_count: number;
  xp: number;
  streak_days: number;
  last_session_at: string | null;
}

// ── Quiz ──────────────────────────────────────────────────────────────────────

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface Quiz {
  id: string;
  companion_id: string;
  session_id: string | null;
  questions: QuizQuestion[];
  created_at: string;
}
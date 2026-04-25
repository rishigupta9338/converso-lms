import { getAllCompanions, getRecentSessions } from "@/lib/actions/companion.action";
import { getSubjectColor } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";

const Page = async () => {
    const user = await currentUser();

    const [companions, recentSessionsCompanions] = await Promise.all([
        getAllCompanions({ limit: 3 }),
        getRecentSessions(10),
    ]);

    const recentValid = (recentSessionsCompanions ?? []).filter(Boolean);

    return (
        <main className="!pt-0 !pb-0">
            <div className="landing-page">
            {/* ═══════════════════════════════════════════════════════════════
                HERO SECTION
            ═══════════════════════════════════════════════════════════════ */}
            <section className="landing-hero">
                {/* Decorative blobs */}
                <div className="landing-blob landing-blob--orange" />
                <div className="landing-blob landing-blob--purple" />

                <div className="landing-hero__content animate-fade-in-up">
                    <p className="landing-label">
                        {user ? `Welcome back, ${user.firstName} 👋` : '🚀 AI-Powered Learning Platform'}
                    </p>
                    <h1 className="landing-hero__title">
                        Learn Anything with{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, #fe5933, #6c5ce7)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}>Your AI Companion</span>
                    </h1>
                    <p className="landing-hero__sub">
                        Start voice conversations with personalized AI tutors.
                        Pick a subject, choose a personality, and learn naturally — just by talking.
                    </p>
                    <div className="landing-hero__actions">
                        <Link href="/companions">
                            <button className="landing-btn landing-btn--primary">
                                Explore Companions →
                            </button>
                        </Link>
                        <Link href="/companions/new">
                            <button className="landing-btn landing-btn--outline">
                                Build Your Own
                            </button>
                        </Link>
                    </div>
                    <div className="landing-hero__trust">
                        {['Voice-first learning', 'Personalized AI tutors', 'Any subject'].map(t => (
                            <span key={t} className="landing-trust-item">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <circle cx="8" cy="8" r="8" fill="#22c55e" opacity="0.15" />
                                    <path d="M5 8l2 2 4-4" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                {t}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="landing-hero__visual animate-fade-in-up animation-delay-200">
                    <Image
                        src="/images/landing/hero.png"
                        alt="AI-powered learning"
                        width={480}
                        height={480}
                        className="landing-hero__img"
                        priority
                    />
                    {/* Floating accent cards */}
                    <div className="landing-float-card landing-float-card--bl animate-float">
                        <div className="landing-float-card__icon" style={{ background: '#f0fdf4' }}>🎯</div>
                        <div>
                            <p className="landing-float-card__title">Study Streak</p>
                            <p className="landing-float-card__sub">7 days in a row!</p>
                        </div>
                    </div>
                    <div className="landing-float-card landing-float-card--tr animate-float animation-delay-300">
                        <div className="landing-float-card__icon" style={{ background: '#f5f3ff' }}>⚡</div>
                        <div>
                            <p className="landing-float-card__title">XP Earned</p>
                            <p className="landing-float-card__sub">+250 today</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════
                FEATURES SECTION
            ═══════════════════════════════════════════════════════════════ */}
            <section className="landing-section landing-section--tinted">
                <div className="landing-section__header animate-fade-in-up">
                    <p className="landing-label" style={{ color: '#fe5933' }}>Why Converso?</p>
                    <h2 className="landing-section__title">A smarter way to learn</h2>
                    <p className="landing-section__sub">
                        Converso uses AI voice companions that adapt to your pace, style, and interests.
                    </p>
                </div>

                <div className="landing-features animate-fade-in-up animation-delay-200">
                    <div className="landing-feature-card group">
                        <div className="landing-feature-card__img">
                            <Image src="/images/landing/voice.png" alt="Voice learning" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        </div>
                        <div className="landing-feature-card__icon" style={{ background: '#fff5f3' }}>🎙️</div>
                        <h3 className="landing-feature-card__title">Voice-First Learning</h3>
                        <p className="landing-feature-card__desc">
                            Have natural voice conversations with AI tutors who explain concepts like a real teacher would.
                        </p>
                    </div>
                    <div className="landing-feature-card group">
                        <div className="landing-feature-card__img">
                            <Image src="/images/landing/analytics.png" alt="Progress tracking" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        </div>
                        <div className="landing-feature-card__icon" style={{ background: '#f0f0ff' }}>📊</div>
                        <h3 className="landing-feature-card__title">Track Progress</h3>
                        <p className="landing-feature-card__desc">
                            See your learning streaks, session history, and growth over time. Stay motivated with achievements.
                        </p>
                    </div>
                    <div className="landing-feature-card group">
                        <div className="landing-feature-card__img landing-feature-card__img--grid">
                            <svg width="180" height="130" viewBox="0 0 180 130" fill="none">
                                <rect x="5" y="5" width="50" height="50" rx="10" fill="#fe5933" opacity="0.1" />
                                <rect x="65" y="5" width="50" height="50" rx="10" fill="#6c5ce7" opacity="0.1" />
                                <rect x="125" y="5" width="50" height="50" rx="10" fill="#0984e3" opacity="0.1" />
                                <rect x="5" y="70" width="50" height="50" rx="10" fill="#fccc41" opacity="0.1" />
                                <rect x="65" y="70" width="50" height="50" rx="10" fill="#fe5933" opacity="0.1" />
                                <rect x="125" y="70" width="50" height="50" rx="10" fill="#6c5ce7" opacity="0.1" />
                                <text x="20" y="38" fontSize="22">🔬</text>
                                <text x="80" y="38" fontSize="22">📐</text>
                                <text x="140" y="38" fontSize="22">💻</text>
                                <text x="20" y="103" fontSize="22">🌍</text>
                                <text x="80" y="103" fontSize="22">📚</text>
                                <text x="140" y="103" fontSize="22">🎨</text>
                            </svg>
                        </div>
                        <div className="landing-feature-card__icon" style={{ background: '#fff9e6' }}>🧠</div>
                        <h3 className="landing-feature-card__title">Any Subject</h3>
                        <p className="landing-feature-card__desc">
                            Science, math, coding, languages, economics — create a custom companion for any subject.
                        </p>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════
                POPULAR COMPANIONS
            ═══════════════════════════════════════════════════════════════ */}
            <section className="landing-section">
                <div className="landing-section__header-row animate-fade-in-up">
                    <div>
                        <p className="landing-label" style={{ color: '#6c5ce7' }}>Explore</p>
                        <h2 className="landing-section__title">Popular Companions</h2>
                    </div>
                    <Link href="/companions" className="landing-link">View all →</Link>
                </div>

                <div className="landing-companions-grid animate-fade-in-up animation-delay-200">
                    {companions.map((companion) => (
                        <Link key={companion.id} href={`/companions/${companion.id}`} className="landing-companion-card group">
                            <div className="landing-companion-card__top" style={{ background: getSubjectColor(companion.subject) }}>
                                <Image
                                    src={`/icons/${companion.subject}.svg`}
                                    alt={companion.subject}
                                    width={40}
                                    height={40}
                                    className="opacity-80"
                                />
                                <span className="landing-companion-card__badge">{companion.subject}</span>
                            </div>
                            <div className="landing-companion-card__body">
                                <h3 className="landing-companion-card__name">{companion.name}</h3>
                                <p className="landing-companion-card__topic">{companion.topic}</p>
                                <div className="landing-companion-card__footer">
                                    <span className="landing-companion-card__duration">
                                        <Image src="/icons/clock.svg" alt="duration" width={13} height={13} />
                                        {companion.duration} mins
                                    </span>
                                    <span className="landing-companion-card__cta">
                                        Launch →
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════
                RECENT SESSIONS + CTA (side by side)
            ═══════════════════════════════════════════════════════════════ */}
            <section className="landing-section landing-section--tinted">
                <div className="landing-split animate-fade-in-up">
                    {/* Sessions table */}
                    <div className="landing-sessions">
                        <h2 className="landing-section__title text-xl">
                            {user ? '📚 Recent Sessions' : '📚 Popular Sessions'}
                        </h2>
                        {recentValid.length === 0 ? (
                            <div className="landing-empty">
                                <span className="text-3xl">🎧</span>
                                <p>Start a voice session and it will appear here</p>
                            </div>
                        ) : (
                            <div className="landing-session-list">
                                {recentValid.slice(0, 5).map((c: any) => (
                                    <Link key={c.id} href={`/companions/${c.id}`} className="landing-session-row group">
                                        <div className="landing-session-row__icon" style={{ background: getSubjectColor(c.subject) }}>
                                            <Image src={`/icons/${c.subject}.svg`} alt={c.subject} width={22} height={22} />
                                        </div>
                                        <div className="landing-session-row__info">
                                            <p className="landing-session-row__name">{c.name}</p>
                                            <p className="landing-session-row__topic">{c.topic}</p>
                                        </div>
                                        <span className="landing-session-row__duration">{c.duration}m</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* CTA card */}
                    <div className="landing-cta">
                        <span className="landing-cta__badge animate-float">✨ Start learning your way</span>
                        <h2 className="landing-cta__title">Build Your Personalized Companion</h2>
                        <p className="landing-cta__sub">
                            Pick a name, subject, voice, &amp; personality — and start learning through voice conversations.
                        </p>
                        <Image src="/images/cta.svg" alt="Build a companion" width={280} height={180} className="animate-float animation-delay-200" />
                        <Link href="/companions/new" className="w-full flex justify-center">
                            <button className="landing-btn landing-btn--gold">
                                <Image src="/icons/plus.svg" alt="plus" width={12} height={12} />
                                Build a Companion
                            </button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════
                STATS BAR
            ═══════════════════════════════════════════════════════════════ */}
            <section className="landing-section">
                <div className="landing-stats animate-fade-in-up">
                    {[
                        { value: '10k+', label: 'Active Learners', color: '#fe5933' },
                        { value: '50+', label: 'Subjects Covered', color: '#6c5ce7' },
                        { value: '100k+', label: 'Sessions Completed', color: '#0984e3' },
                        { value: '4.9★', label: 'Average Rating', color: '#fccc41' },
                    ].map(s => (
                        <div key={s.label} className="landing-stat">
                            <p className="landing-stat__value" style={{ color: s.color }}>{s.value}</p>
                            <p className="landing-stat__label">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
        </main>
    );
};

export default Page;
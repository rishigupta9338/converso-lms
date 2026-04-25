import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  getUserCompanions,
  getUserSessions,
  getBookmarkedCompanions,
} from "@/lib/actions/companion.action";
import Image from "next/image";
import CompanionsList from "@/components/CompanionsList";

const Profile = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const [companions, sessionHistory, bookmarkedCompanions] = await Promise.all([
    getUserCompanions(user.id),
    getUserSessions(user.id),
    getBookmarkedCompanions(user.id),
  ]);

  return (
    <main className="min-lg:w-3/4">
      {/* ── Profile header ──────────────────────────────────────────────── */}
      <section className="flex justify-between gap-6 max-sm:flex-col items-center animate-fade-in-up">
        <div className="flex gap-5 items-center">
          <div className="relative">
            <Image
              src={user.imageUrl}
              alt={user.firstName!}
              width={100}
              height={100}
              className="rounded-2xl ring-4 ring-black/5"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="font-bold text-2xl">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {user.emailAddresses[0].emailAddress}
            </p>
            <p className="text-xs text-muted-foreground">
              🎯 Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* ── Stats cards ─────────────────────────────────────────────────── */}
        <div className="flex gap-4">
          <div className="stat-card stat-card--orange animate-count-up animation-delay-100">
            <div className="flex gap-2 items-center">
              <Image src="/icons/check.svg" alt="checkmark" width={20} height={20} />
              <p className="text-3xl font-bold">{sessionHistory.length}</p>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Lessons completed</p>
          </div>

          <div className="stat-card stat-card--blue animate-count-up animation-delay-200">
            <div className="flex gap-2 items-center">
              <Image src="/icons/cap.svg" alt="cap" width={20} height={20} />
              <p className="text-3xl font-bold">{companions.length}</p>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Companions created</p>
          </div>

          <div className="stat-card stat-card--purple animate-count-up animation-delay-300">
            <div className="flex gap-2 items-center">
              <Image src="/icons/bookmark-filled.svg" alt="bookmarks" width={20} height={20} />
              <p className="text-3xl font-bold">{bookmarkedCompanions.length}</p>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Bookmarked</p>
          </div>
        </div>
      </section>

      {/* ── Accordions ──────────────────────────────────────────────────── */}
      <Accordion type="multiple" className="animate-fade-in-up animation-delay-300">
        <AccordionItem value="bookmarks">
          <AccordionTrigger className="text-2xl font-bold">
            📑 Bookmarked Companions{" "}
            {bookmarkedCompanions.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({bookmarkedCompanions.length})
              </span>
            )}
          </AccordionTrigger>
          <AccordionContent>
            {bookmarkedCompanions.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">📚</span>
                <p>No bookmarks yet — bookmark a companion from the library!</p>
              </div>
            ) : (
              <CompanionsList
                companions={bookmarkedCompanions as never}
                title="Bookmarked Companions"
              />
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="recent">
          <AccordionTrigger className="text-2xl font-bold">
            🕐 Recent Sessions
          </AccordionTrigger>
          <AccordionContent>
            {sessionHistory.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">🎙️</span>
                <p>No sessions yet — start a conversation with a companion!</p>
              </div>
            ) : (
              <CompanionsList
                title="Recent Sessions"
                companions={sessionHistory as never}
              />
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="companions">
          <AccordionTrigger className="text-2xl font-bold">
            🤖 My Companions{" "}
            {companions.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({companions.length})
              </span>
            )}
          </AccordionTrigger>
          <AccordionContent>
            {companions.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">🔨</span>
                <p>You haven&apos;t created any companions yet.</p>
              </div>
            ) : (
              <CompanionsList title="My Companions" companions={companions as never} />
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};

export default Profile;
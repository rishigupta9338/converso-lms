"use client";
import { removeBookmark, addBookmark } from "@/lib/actions/companion.action";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface CompanionCardProps {
  id: string;
  name: string;
  topic: string;
  subject: string;
  duration: number;
  color: string;
  bookmarked?: boolean;
}

const CompanionCard = ({
  id,
  name,
  topic,
  subject,
  duration,
  color,
  bookmarked = false,
}: CompanionCardProps) => {
  const pathname = usePathname();

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (bookmarked) {
      await removeBookmark(id, pathname);
    } else {
      await addBookmark(id, pathname);
    }
  };

  return (
    <article className="companion-card" style={{ borderTop: `3px solid ${color}` }}>
      {/* ── Header row ──────────────────── */}
      <div className="flex justify-between items-center">
        <div className="subject-badge">{subject}</div>
        <button
          className="companion-bookmark"
          onClick={handleBookmark}
          aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <Image
            src={bookmarked ? "/icons/bookmark-filled.svg" : "/icons/bookmark.svg"}
            alt="bookmark"
            width={12.5}
            height={15}
          />
        </button>
      </div>

      {/* ── Content ─────────────────────── */}
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold leading-tight">{name}</h2>
        <p className="text-sm text-muted-foreground line-clamp-2">{topic}</p>
      </div>

      {/* ── Footer ──────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Image src="/icons/clock.svg" alt="duration" width={14} height={14} />
          <p className="text-sm">{duration} mins</p>
        </div>

        <Link href={`/companions/${id}`}>
          <button className="btn-primary text-sm py-2 px-4">
            Launch →
          </button>
        </Link>
      </div>
    </article>
  );
};

export default CompanionCard;
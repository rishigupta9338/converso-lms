import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn, getSubjectColor } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

interface Companion {
  id: string;
  subject: string;
  name: string;
  topic: string;
  duration: number;
}

interface CompanionsListProps {
  title: string;
  companions?: Companion[];
  classNames?: string;
}

const CompanionsList = ({ title, companions, classNames }: CompanionsListProps) => {
  return (
    <article className={cn('companion-list', classNames)}>
      <h2 className="font-bold text-2xl">{title}</h2>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-sm font-semibold text-muted-foreground w-2/3">Lesson</TableHead>
            <TableHead className="text-sm font-semibold text-muted-foreground">Subject</TableHead>
            <TableHead className="text-sm font-semibold text-muted-foreground text-right">Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companions?.filter(Boolean).map(({ id, subject, name, topic, duration }, index) => (
            <TableRow
              key={id}
              className="group transition-colors duration-200 hover:bg-black/[0.02] cursor-pointer"
            >
              <TableCell>
                <Link href={`/companions/${id}`}>
                  <div className="flex items-center gap-3">
                    <div
                      className="size-[56px] flex items-center justify-center rounded-xl max-md:hidden transition-transform duration-200 group-hover:scale-105"
                      style={{ backgroundColor: getSubjectColor(subject) }}
                    >
                      <Image
                        src={`/icons/${subject}.svg`}
                        alt={subject}
                        width={28}
                        height={28}
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-bold text-lg group-hover:text-accent-orange transition-colors duration-200">
                        {name}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {topic}
                      </p>
                    </div>
                  </div>
                </Link>
              </TableCell>
              <TableCell>
                <div className="subject-badge w-fit max-md:hidden">
                  {subject}
                </div>
                <div className="flex items-center justify-center rounded-xl w-fit p-2 md:hidden" style={{ backgroundColor: getSubjectColor(subject) }}>
                  <Image
                    src={`/icons/${subject}.svg`}
                    alt={subject}
                    width={18}
                    height={18}
                  />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 w-full justify-end">
                  <p className="text-lg font-medium">
                    {duration}{' '}
                    <span className="max-md:hidden text-muted-foreground font-normal text-sm">mins</span>
                  </p>
                  <Image src="/icons/clock.svg" alt="minutes" width={14} height={14} className="md:hidden" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {(!companions || companions.filter(Boolean).length === 0) && (
        <div className="empty-state">
          <span className="empty-state-icon">📭</span>
          <p>Nothing here yet</p>
        </div>
      )}
    </article>
  )
}

export default CompanionsList;
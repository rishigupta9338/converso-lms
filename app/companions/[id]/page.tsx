import { getCompanion } from "@/lib/actions/companion.action";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getSubjectColor } from "@/lib/utils";
import Image from "next/image";
import CompanionComponent from "@/components/CompanionComponent";

interface CompanionSessionPageProps {
  params: {
    id: string;
  };
}

export default async function CompanionSession({ params }: CompanionSessionPageProps) {
  const { id } = params;

  const companion = await getCompanion(id);
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  if (!companion?.name) redirect("/companions");

  const { name, subject, topic, duration } = companion;

  return (
    <div>
      <div>
        <div>
          <Image src="" alt="" />
          <div>
            <h1>{name}</h1>
            <p>{subject}</p>
          </div>
          <p>{topic}</p>
        </div>
        <div>{duration} minutes</div>
      </div>
      <CompanionComponent />
    </div>
  );
}
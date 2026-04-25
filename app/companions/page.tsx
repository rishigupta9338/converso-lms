import { getAllCompanions } from "@/lib/actions/companion.action";
import CompanionCard from "@/components/CompanionCard";
import { getSubjectColor } from "@/lib/utils";
import SearchInput from "@/components/SearchInput";
import SubjectFilter from "@/components/SubjectFilter";

const CompanionsLibrary = async ({ searchParams }: SearchParams) => {
    const filters = await searchParams;
    const subject = filters.subject ? filters.subject : '';
    const topic = filters.topic ? filters.topic : '';

    const companions = await getAllCompanions({ subject, topic });

    return (
        <main>
            <section className="flex justify-between gap-4 max-sm:flex-col animate-fade-in-up">
                <div className="flex flex-col gap-1">
                    <h1>Companion Library</h1>
                    <p className="text-muted-foreground text-sm">
                        Browse {companions.length} companions across all subjects
                    </p>
                </div>
                <div className="flex gap-3 items-center">
                    <SearchInput />
                    <SubjectFilter />
                </div>
            </section>
            <section className="companions-grid animate-fade-in-up animation-delay-200">
                {companions.map((companion, index) => (
                    <CompanionCard
                        key={companion.id}
                        {...companion}
                        color={getSubjectColor(companion.subject)}
                    />
                ))}
            </section>
        </main>
    )
}

export default CompanionsLibrary
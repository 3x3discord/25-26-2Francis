import { ArrowUpRight, GraduationCap } from 'lucide-react';

interface TeachersSectionProps {
  onOpenTeachersDirectory: () => void;
}

export function TeachersSection({
  onOpenTeachersDirectory,
}: TeachersSectionProps) {
  return (
    <section
      id="teachers"
      aria-label="Teachers and Mentors"
      className="bg-paper border-t border-hairline py-16 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Mentors &amp; Educators · 1 Francis 2025 — 2 Francis 2026
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
              Teachers Who Guided the Class
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Every milestone across Secondary 1 and Secondary 2 rested on the steady care, patience, and standards set by our Form Teachers and subject educators.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenTeachersDirectory}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
          >
            <GraduationCap className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Open Teachers Directory</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
}

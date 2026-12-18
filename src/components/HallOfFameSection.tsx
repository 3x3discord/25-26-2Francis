import { useMemo } from 'react';
import { ArrowUpRight, Award, Shield, Trophy } from 'lucide-react';
import { MemberProfile } from '../types/chronicle';

interface HallOfFameSectionProps {
  students: MemberProfile[];
  onOpenHallOfFame: () => void;
}

export function HallOfFameSection({
  students,
  onOpenHallOfFame,
}: HallOfFameSectionProps) {
  const roleHoldersCount = useMemo(
    () =>
      students.filter((s) => s.leadership && s.leadership.trim() !== '-').length,
    [students]
  );

  return (
    <section
      id="hall-of-fame"
      aria-label="Hall of Fame Overview"
      className="bg-limestone/45 border-t border-hairline py-16 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6 space-y-10">
        {/* Section Header + View Hall Of Fame CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-hairline">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Roll of Honour · 2025 — 2026
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
              Hall Of Fame: Honours, Leaders &amp; Milestones
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Celebrating the competition podiums, elected class chairmen, peer support leaders, and representatives who gave 1 Francis 2025 and 2 Francis 2026 its character.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenHallOfFame}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>View Hall Of Fame</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <Trophy className="w-5 h-5 text-azure shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Major Competition Honours
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
                4 Class Podiums &amp; Finals
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Shield className="w-5 h-5 text-azure shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Elected CLC Terms
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
                3 Leadership Committees
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Award className="w-5 h-5 text-azure shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                2026 Appointed Role-Holders
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
                {roleHoldersCount} Student Leaders &amp; Reps
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}

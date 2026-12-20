import { ArrowUpRight, Plus } from 'lucide-react';
import { ChronicleEvent, TimelineScope } from '../types/chronicle';

interface SharedMemoriesHomeSectionProps {
  totalAllCount: number;
  communityCount: number;
  myCount: number;
  recentUserEvents: ChronicleEvent[];
  onOpenMemories: (scope: TimelineScope) => void;
  onOpenAddMemory: () => void;
  onOpenReader: (event: ChronicleEvent) => void;
}

export function SharedMemoriesHomeSection({
  totalAllCount,
  communityCount,
  myCount,
  recentUserEvents,
  onOpenMemories,
  onOpenAddMemory,
  onOpenReader,
}: SharedMemoriesHomeSectionProps) {
  return (
    <section
      id="shared-memories"
      aria-label="Shared Memories and Personal Timeline"
      className="bg-limestone/60 border-t border-hairline py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Collaborative Archive · Community &amp; Personal Timelines
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
              Add Your Own Memory to the Timeline
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
              Every chapter doesn’t have to come from one notebook. Contribute your own moments from 2025 and 2026, explore the complete timeline with memories added by every classmate, or switch anytime to view only the memories you added yourself.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenAddMemory}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Add a Memory</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenMemories('full')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-ink bg-paper hover:bg-parchment border border-hairline transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <span>View Full Timeline ({totalAllCount})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenMemories('mine')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-ink bg-paper hover:bg-parchment border border-hairline transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <span>Only My Memories ({myCount})</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-paper border border-hairline rounded-sm p-6 space-y-5">
            <dl className="grid grid-cols-3 gap-4 pb-5 border-b border-hairline">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Full Span
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {totalAllCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Added by All
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {communityCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Yours
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {myCount}
                </dd>
              </div>
            </dl>

            {recentUserEvents.length === 0 ? (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Latest Additions
                </p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  No user memories have been added yet. Use “Add a Memory” to contribute the first classmate milestone.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Recent Community Additions
                </p>
                <ul className="divide-y divide-hairline">
                  {recentUserEvents.slice(0, 3).map((evt) => (
                    <li key={evt.id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onOpenReader(evt)}
                        className="w-full text-left group cursor-pointer"
                      >
                        <p className="font-serif text-base font-medium text-ink group-hover:text-azure truncate">
                          {evt.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
                          {evt.displayDate} ·{' '}
                          {evt.isMine
                            ? 'Added by You'
                            : `Added by ${evt.authorName || 'Class Member'}`}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

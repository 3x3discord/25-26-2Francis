import { ArrowUpRight, Images } from 'lucide-react';
import { MONTHS_2025_2026 } from '../data/events';
import { ChronicleEvent } from '../types/chronicle';

interface GallerySectionProps {
  events: ChronicleEvent[];
  onOpenPlates: (monthIndex?: number | null) => void;
}

export function GallerySection({ events, onOpenPlates }: GallerySectionProps) {
  const totalPlates = events.reduce((acc, evt) => acc + evt.photos.length, 0);
  const plates2025 = events
    .filter((evt) => evt.year === 2025)
    .reduce((acc, evt) => acc + evt.photos.length, 0);
  const plates2026 = events
    .filter((evt) => evt.year === 2026)
    .reduce((acc, evt) => acc + evt.photos.length, 0);

  const monthsWithPlates = MONTHS_2025_2026.map((month) => {
    const count = events
      .filter((evt) => evt.monthIndex === month.index)
      .reduce((acc, evt) => acc + evt.photos.length, 0);
    return { ...month, count };
  }).filter((m) => m.count > 0);

  return (
    <section
      id="gallery"
      aria-label="Archival Plates Overview"
      className="bg-paper border-t border-hairline py-16 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Archival Contact Sheet · 2025 — 2026
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
              Every Plate From Two Years Together
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
              All {totalPlates} photographs and video plates from 1 Francis 2025 and 2 Francis 2026—from Sec 1 Orientation, Camp, and Sports Day to classroom projects and celebrations—are organized in our dedicated Plates gallery by year and month.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPlates(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Images className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>View Plates</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-limestone/60 border border-hairline rounded-sm p-6 space-y-5">
            <dl className="grid grid-cols-3 gap-4 pb-5 border-b border-hairline">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Total Plates
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {totalPlates}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  2025
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {plates2025}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  2026
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {plates2026}
                </dd>
              </div>
            </dl>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Recorded Months ({monthsWithPlates.length})
                </p>
                <button
                  type="button"
                  onClick={() => onOpenPlates(null)}
                  className="text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer"
                >
                  Open Timeline →
                </button>
              </div>

              {monthsWithPlates.length === 0 ? (
                <p className="text-sm text-ink-muted leading-relaxed">
                  No plates uploaded yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {monthsWithPlates.map((m) => (
                    <button
                      key={m.index}
                      type="button"
                      onClick={() => onOpenPlates(m.index)}
                      className="px-2.5 py-1 text-[11px] font-mono bg-paper hover:bg-lapis hover:text-on-accent border border-hairline rounded-sm text-ink transition-colors tabular-nums cursor-pointer"
                    >
                      {m.label} ({m.count})
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

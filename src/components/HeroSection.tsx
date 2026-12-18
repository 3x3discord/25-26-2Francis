import { ArrowDown, ArrowDownRight, ArrowUpRight, Users } from 'lucide-react';

interface HeroSectionProps {
  totalChapters: number;
  totalPhotos: number;
  totalAppreciations: number;
  onStartReading: () => void;
  onOpenMembers: () => void;
}

const EMBERS = [
  { left: '12%', bottom: '12%', size: 'w-1.5 h-1.5', delay: '0s', duration: '6.5s' },
  { left: '24%', bottom: '8%', size: 'w-1 h-1', delay: '1.4s', duration: '5.5s' },
  { left: '38%', bottom: '16%', size: 'w-1.5 h-1.5', delay: '2.6s', duration: '7.2s' },
  { left: '54%', bottom: '10%', size: 'w-2 h-2', delay: '0.8s', duration: '6.8s' },
  { left: '66%', bottom: '18%', size: 'w-1 h-1', delay: '3.1s', duration: '5.8s' },
  { left: '78%', bottom: '12%', size: 'w-1.5 h-1.5', delay: '1.9s', duration: '6.2s' },
  { left: '88%', bottom: '14%', size: 'w-1 h-1', delay: '4.0s', duration: '7.0s' },
];

export function HeroSection({
  totalChapters,
  totalPhotos,
  totalAppreciations,
  onStartReading,
  onOpenMembers,
}: HeroSectionProps) {
  const handleScrollDown = () => {
    const target = document.getElementById('overview-manifesto');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="overview" className="border-b border-hairline bg-paper">
      {/* Blue Fiery Live Hero Banner */}
      <div className="relative overflow-hidden bg-[#061124] border-b border-hairline">
        {/* Fallback Atmospheric Gradient + Generated Blue Flame Artwork */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_75%,_rgba(37,99,235,0.45)_0%,_rgba(12,35,79,0.75)_45%,_#061124_100%)]"
        >
          <img
            src="/src/assets/images/blue_fire_legacy_1795450872231.jpg"
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-flame-breathe select-none"
          />
        </div>

        {/* Live Drifting Blue Embers */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          {EMBERS.map((ember, idx) => (
            <span
              key={idx}
              style={{
                left: ember.left,
                bottom: ember.bottom,
                animationDelay: ember.delay,
                animationDuration: ember.duration,
              }}
              className={`absolute ${ember.size} rounded-full bg-[#7CC4FF] shadow-[0_0_10px_#3B82F6] animate-ember-rise`}
            />
          ))}
        </div>

        {/* Measured Contrast Scrim for Crisp Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#050E1E]/92 via-[#07152D]/76 to-[#050E1E]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050E1E]/80 via-transparent to-[#050E1E]/40"
        />

        {/* Hero Typography & Two Options */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-16 sm:py-22 lg:py-28">
          <div className="max-w-3xl">
            <p className="font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.22em] text-[#9BC9FF]">
              THE OFFICIAL HOME OF 2 FRANCIS.
            </p>

            <h1 className="mt-4 font-serif text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.03] tracking-tight text-[#F4F8FD] text-balance">
              MORE THAN A CLASS.{' '}
              <span className="italic font-medium text-[#A8D5FF]">
                A LEGACY.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#DCEAF9] max-w-2xl">
              From S1OP, Inter-House Games, to the final EYE exams and LDOS— the official home of our Memories, the Journey, Events, and Hall of Fame.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartReading}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#061124] bg-[#E8F2FD] hover:bg-white transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061124] focus-visible:ring-[#9BC9FF]"
              >
                <span>View Chapters</span>
                <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={onOpenMembers}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#F4F8FD] bg-[#0E2448]/80 hover:bg-[#16388A] border border-[#6EA8E8]/45 transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061124] focus-visible:ring-[#9BC9FF]"
              >
                <Users className="w-4 h-4" strokeWidth={1.75} />
                <span>View Members</span>
              </button>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={handleScrollDown}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#C8E0FA] hover:text-white bg-[#0B1B36]/60 hover:bg-[#132C57]/80 border border-[#6EA8E8]/30 transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061124] focus-visible:ring-[#9BC9FF]"
              >
                <span>Scroll</span>
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Manifesto Band + Vertical Editorial Rail: Above Archive Span & Below Hero Buttons */}
      <div
        id="overview-manifesto"
        className="relative overflow-x-clip bg-[#061124] border-b border-hairline scroll-mt-16"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_60%_40%,_rgba(37,99,235,0.28)_0%,_rgba(8,22,48,0.88)_55%,_#061124_100%)]"
        >
          <img
            src="/src/assets/images/two_francis_manifesto_1795523301326.jpg"
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
        </div>

        {/* Measured Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040C1B]/94 via-[#06142A]/84 to-[#040C1B]/72"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#040C1B]/60 via-transparent to-[#040C1B]/80"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Manifesto */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <div className="space-y-2.5">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#9BC9FF]">
                  THE OFFICIAL HOME OF 2 FRANCIS
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F8FD] text-balance">
                  MORE THAN A CLASS.{' '}
                  <span className="italic font-medium text-[#A8D5FF]">
                    A LEGACY.
                  </span>
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#E2EEFC]">
                <p>
                  2 Francis is more than just a group of 39 individuals. It&apos;s the togetherness, the values, the unforgettable moments and everything we&apos;ve built along the way.
                </p>
                <p>
                  From our first-ever Lessons to the Friendships Forged and the Memories we’ve made, every minute has added another chapter to our story.
                </p>
                <p className="pt-1 font-serif text-xl sm:text-2xl italic text-[#F4F8FD]">
                  This is where we keep that story alive.
                </p>
              </div>
            </div>

            {/* Right Column: Vertical Timeline Rail with Three Editorial Pillars */}
            <div
              aria-label="Overview Pillars Timeline"
              className="lg:col-span-7 relative pl-9 space-y-6"
            >
              {/* Vertical Rail Line */}
              <div
                aria-hidden="true"
                className="absolute left-[9px] top-8 bottom-8 w-px bg-gradient-to-b from-[#7CC4FF] via-[#3B82F6]/65 to-[#1E3B6E]"
              />

              {/* Pillar 01 */}
              <article className="relative bg-[#07152D]/82 backdrop-blur-xs border border-[#24467D]/85 hover:border-[#6DB5FF]/60 transition-colors rounded-sm p-6 sm:p-7">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-7 w-3 h-3 rotate-45 bg-[#7CC4FF] border border-[#CBE4FF] shadow-[0_0_12px_rgba(124,196,255,0.55)]"
                />
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7CC4FF]">
                  Pillar One · House &amp; Athletics
                </p>
                <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold tracking-[0.03em] text-[#F4F8FD] tabular-nums">
                  01: OUR COMPETITIONS
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D7E6F9]">
                  From fast-paced Inter-House Captain’s Ball courts in TK Low Hall and Tchoukball matches to clinching third place at Marist’s Fist Competition, we competed shoulder to shoulder in Chanel Blue. Every contest tested our determination—felt in the roar from the sidelines and the pride of backing one another until the final whistle.
                </p>
                <div className="mt-5 pt-3.5 border-t border-[#1E3B6E]/80">
                  <button
                    type="button"
                    onClick={onStartReading}
                    className="w-full inline-flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9BC9FF] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                  >
                    <span>Explore Competition Chapters</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                </div>
              </article>

              {/* Pillar 02 */}
              <article className="relative bg-[#07152D]/82 backdrop-blur-xs border border-[#24467D]/85 hover:border-[#6DB5FF]/60 transition-colors rounded-sm p-6 sm:p-7">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-7 w-3 h-3 rotate-45 bg-[#3B82F6] border border-[#9BC9FF]"
                />
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9BC9FF]">
                  Pillar Two · Students &amp; Mentors
                </p>
                <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold tracking-[0.03em] text-[#F4F8FD] tabular-nums">
                  02: THE PEOPLE BEHIND IT
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D7E6F9]">
                  Thirty-nine distinct personalities make up 2 Francis 2026—guided by our Form Teachers, Class Leadership Committees, Peer Support Leaders, and classmates who stepped forward when it mattered most. Behind every milestone is a quiet network of friendships, inside jokes, shared notebooks, and steady encouragement.
                </p>
                <div className="mt-5 pt-3.5 border-t border-[#1E3B6E]/80">
                  <button
                    type="button"
                    onClick={onOpenMembers}
                    className="w-full inline-flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9BC9FF] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                  >
                    <span>View Members Directory</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                </div>
              </article>

              {/* Pillar 03 */}
              <article className="relative bg-[#07152D]/82 backdrop-blur-xs border border-[#24467D]/85 hover:border-[#6DB5FF]/60 transition-colors rounded-sm p-6 sm:p-7">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-7 w-3 h-3 rotate-45 bg-[#12284D] border border-[#6DB5FF]/85"
                />
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9DB8DE]">
                  Pillar Three · 2025 – 2026 Chronicle
                </p>
                <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold tracking-[0.03em] text-[#F4F8FD] tabular-nums">
                  03: THE HISTORY WE SHARE
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D7E6F9]">
                  Beginning on 2 January 2025 at the Sec 1 Orientation Programme and stretching through Literature group projects, Project Shine, Values-in-Action, and the final End-of-Year Examinations of Secondary 2, this chronicle preserves our two-year arc—keeping the chapters of 1 Francis 2025 and 2 Francis 2026 alive long after the last bell.
                </p>
                <div className="mt-5 pt-3.5 border-t border-[#1E3B6E]/80">
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('timeline');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      } else {
                        onStartReading();
                      }
                    }}
                    className="w-full inline-flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9BC9FF] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                  >
                    <span>Browse 2025–2026 Timeline</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Chronicle Index Strip */}
      <div className="max-w-6xl mx-auto px-6 py-8 lg:py-10">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Archive Span
            </dt>
            <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
              Jan 2025 – Dec 2026
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Chapters Recorded
            </dt>
            <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
              {totalChapters} Milestones
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Photographic Plates
            </dt>
            <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
              {totalPhotos} {totalPhotos === 1 ? 'Plate' : 'Plates'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Shared Appreciations
            </dt>
            <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
              {totalAppreciations} Reflections
            </dd>
          </div>
        </dl>
      </div>

    </section>
  );
}

const MARIST_PILLARS = [
  'Presence',
  'Simplicity',
  'Family Spirit',
  'Love of Work',
  'In the Way of Mary',
];

export function LegacySection() {
  return (
    <section
      id="legacy"
      aria-label="School Mottos and Chanel House Value"
      className="bg-paper border-b border-hairline py-14 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6 space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Maris Stella High School · Heritage &amp; Ethos
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
            Our Legacy: School Mottos &amp; House Values
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Every chapter of 1 Francis 2025 and 2 Francis 2026 rests on the four virtues of our school motto and the blue spirit carried by our house, Chanel.
          </p>
        </div>

        {/* School Mottos Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <article className="lg:col-span-7 bg-limestone/65 border border-hairline rounded-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Fourfold School Motto
              </p>
              <p className="mt-4 font-serif text-3xl sm:text-5xl font-semibold tracking-wider text-ink">
                勤 · 勉 · 忠 · 勇
              </p>
              <p className="mt-3 font-serif text-xl sm:text-2xl italic text-azure">
                Diligence · Determination · Loyalty · Courage
              </p>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed max-w-2xl border-t border-hairline pt-5">
              Grounded in the vision of school founder Brother Chanel Soon and St. Marcellin Champagnat, these four principles guide every Marist gentleman through lessons, co-curriculars, Inter-House Games, and life beyond school gates.
            </p>
          </article>

          <article className="lg:col-span-5 bg-limestone/65 border border-hairline rounded-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Marist Foundation Motto
              </p>
              <blockquote className="mt-4 font-serif text-2xl sm:text-3xl italic leading-snug text-ink">
                “All to Jesus through Mary, All to Mary for Jesus.”
              </blockquote>
              <p className="mt-2 font-mono text-xs text-azure">
                Ad Jesum per Mariam · Est. 1958
              </p>
            </div>

            <div className="border-t border-hairline pt-5 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Five Marist Pillars
              </p>
              <p className="text-sm text-ink leading-relaxed">
                {MARIST_PILLARS.join(' · ')}
              </p>
            </div>
          </article>
        </div>

        {/* Our House & Value: Chanel House Feature */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-hairline">
            <h3 className="font-serif text-2xl font-medium text-ink">
              Our House &amp; Core Value
            </h3>
            <p className="font-mono text-xs text-ink-muted">
              Chanel House · Blue House · 勉 Determination
            </p>
          </div>

          <article className="bg-limestone/65 border border-hairline rounded-sm p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Identity Column */}
              <div className="lg:col-span-4 space-y-4">
                <div aria-hidden="true" className="h-0.5 w-14 bg-blue-400" />
                <div className="flex items-baseline justify-between gap-3">
                  <h4 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
                    Chanel House
                  </h4>
                  <span className="font-serif text-4xl font-semibold text-azure">
                    勉
                  </span>
                </div>
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  Blue House · Determination
                </p>
                <p className="pt-3 border-t border-hairline font-mono text-xs text-ink-muted">
                  Named after school founder Brother Chanel Soon
                </p>
              </div>

              {/* Right Elaboration Column */}
              <div className="lg:col-span-8 space-y-4 text-sm sm:text-[15px] leading-relaxed text-ink-muted max-w-prose">
                <p className="font-serif text-xl sm:text-2xl italic text-ink">
                  “Determination is the quiet decision to keep pushing forward together long after the initial excitement fades.”
                </p>
                <p>
                  Worn proudly on the Blue House crest as <strong className="text-ink font-medium">勉 (Determination)</strong>, this value honours Brother Chanel Soon’s own perseverance when establishing Maris Stella High School—starting with humble beginnings and refusing to yield in the face of steep obstacles.
                </p>
                <p>
                  For 1 Francis 2025 and 2 Francis 2026, Determination shows up in the everyday moments: putting in honest hours before the End-of-Year Examinations when fatigue sets in, giving every ounce on the court and pitch during Inter-House Games regardless of the scoreboard, and lifting up a classmate whenever things get difficult so the whole class finishes strong together.
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Award, Shield, Trophy } from 'lucide-react';
import { MemberProfile } from '../types/chronicle';

export type HallCategory =
  | 'all'
  | 'Competitions'
  | 'Leadership & Service'
  | 'Football';

export interface HonourEntry {
  id: string;
  category: Exclude<HallCategory, 'all'>;
  era: string;
  title: string;
  honorees: string;
  summary: string;
  chapterId?: string;
  chapterLabel?: string;
}

export const HONOUR_ENTRIES: HonourEntry[] = [
  {
    id: 'hof-marist-fist',
    category: 'Competitions',
    era: 'May 2025 · Marist’s Fist',
    title: '3rd Place — Marist’s Fist Competition',
    honorees: '1 Francis 2025 Class Cohort',
    summary:
      'With all eyes turned on the class, united camaraderie and collective effort carried 1 Francis onto the podium in 3rd place before heading straight into SEP.',
    chapterId: 'evt-2025-05-marist-fist',
    chapterLabel: 'Chapter 08',
  },
  {
    id: 'hof-ihg-captains-ball',
    category: 'Competitions',
    era: '23 May 2025 · Inter-House Games',
    title: 'Captain’s Ball Championship Finalists',
    honorees: 'Brayden’s Team & Chanel House Supporters',
    summary:
      'Fought all the way to the Inter-House Captain’s Ball Final in the Primary School Hall against Francois, who placed three separate teams in the semi-finals.',
    chapterId: 'evt-2025-05-ihg-final',
    chapterLabel: 'Chapter 07',
  },
  {
    id: 'hof-tchoukball-ihg',
    category: 'Competitions',
    era: 'Mar – Apr 2026 · Inter-House Games',
    title: 'Chanel House Spirit — Tchoukball IHG',
    honorees: '2 Francis 2026 & Chanel House Squad',
    summary:
      'Competed across two spirited days of Secondary 2 Tchoukball Inter-House Games, proving that shared smiles and memories outlast every final scoreboard.',
    chapterId: 'evt-2026-03-tchoukball-day1',
    chapterLabel: 'Chapter 30',
  },
  {
    id: 'hof-tchoukball-day2',
    category: 'Competitions',
    era: '2 Apr 2026 · Inter-House Games',
    title: 'S2 Tchoukball Plate Champions — Chanel 3',
    honorees:
      'Chua Hongxiang · Lim Cheng Xian · Javier Ho · Brayden Lee · Dylan Chen · Ignatius Loy · Vincenzo Lee',
    summary:
      'Clutched a thrilling 7-5 victory in the Plate Final against Alfano after a dramatic final-minute goal by Hongxiang, securing gold for Chanel 3.',
    chapterId: 'evt-2026-04-tchoukball-day2',
    chapterLabel: 'Chapter 32',
  },
  {
    id: 'hof-clc-first',
    category: 'Leadership & Service',
    era: '22 Feb 2025 · Inaugural Term',
    title: 'First Class Leadership Committee',
    honorees: 'Shane Ng (CLC) · Ni Pei-Che & Jude Loh (Vice-CLCs)',
    summary:
      'Elected in the first official class vote of Secondary 1—with Shane winning by a landslide alongside Pei Che and Jude to set the early tone for 1 Francis.',
    chapterId: 'evt-2025-02-clc',
    chapterLabel: 'Chapter 02',
  },
  {
    id: 'hof-clc-term2',
    category: 'Leadership & Service',
    era: '21 May 2025 · Term 2 Mandate',
    title: 'Term 2 Class Leadership Trio',
    honorees: 'Jude Loh (CLC) · Ethan James Lim & Tristan Tay (Vice-CLCs)',
    summary:
      'Stepped forward mid-year to shoulder class governance and keep 1 Francis united through Term 3 activities, camp, and year-end examinations.',
    chapterId: 'evt-2025-05-clc-candidates',
    chapterLabel: 'Chapter 06',
  },
  {
    id: 'hof-clc-2026',
    category: 'Leadership & Service',
    era: '16 Jan 2026 · Secondary 2',
    title: '2026 Class Leadership Committee',
    honorees:
      'Yan Keng Hsiong (CLC) · Javier Ho (Vice-CLC Admin) · Ignatius Loy (Vice-CLC Student Engagement)',
    summary:
      'Led 2 Francis 2026 through Secondary 2 with structured administration, student engagement, and steady leadership toward our final year-end milestones.',
    chapterId: 'evt-2026-01-new-clcs',
    chapterLabel: 'Chapter 24',
  },
  {
    id: 'hof-psl-roll',
    category: 'Leadership & Service',
    era: '1 Apr 2026 · Peer Support',
    title: 'Peer Support Leaders (PSLs)',
    honorees: 'Ethan Chong Jin Quan · Zavier Lok Cho Rui',
    summary:
      'Officially appointed on 1 April 2026 to champion peer well-being, look out for classmates, and support juniors across the school community.',
    chapterId: 'evt-2026-04-psl-appointment',
    chapterLabel: 'Chapter 26',
  },
  {
    id: 'hof-lit-roll',
    category: 'Leadership & Service',
    era: '2025 – 2026 · Leaders in Tech',
    title: 'Leaders in Tech (LiT) Cohort',
    honorees:
      'Chua Hongxiang · Ethan James Lim · Tristan Tay · Zhang Haoyuan',
    summary:
      'Supported class digital infrastructure, classroom presentations, and technical setups across assemblies, lessons, and class events.',
  },
  {
    id: 'hof-subject-reps',
    category: 'Leadership & Service',
    era: '2025 – 2026 · Academic Ambassadors',
    title: 'Subject Representatives & Language Ambassadors',
    honorees:
      'Cyrus Hoe (Science) · Zavier Lok (Math) · Michael Chan (EL) · Kayden Chai (EL Amb.) · Ni Pei-Che & Zhang Haoyuan (CL Amb.) · Vincenzo Lee (Hist) · Tristan Tay & Zhang Baoyun (Geog)',
    summary:
      'Coordinated submissions, bridged communication between teachers and classmates, and upheld academic standards across every subject.',
  },
  {
    id: 'hof-kitkat-league',
    category: 'Football',
    era: 'Jul – Aug 2026 · KitKat League',
    title: 'KitKat League Class Football Championship',
    honorees: 'Chanel 3 (Champions) · Chanel 5 · Vozinha FC · NPCC FC',
    summary:
      'Fierce lunchtime matchdays, tactical goals by Hongxiang and Javier, and intense table battles across 3 matchdays leading up to the grand Decider.',
    chapterId: 'evt-2026-07-kitkat-league-md1',
    chapterLabel: 'Chapter 45',
  },
  {
    id: 'hof-kitkat-decider',
    category: 'Football',
    era: '14 Aug 2026 · KitKat Decider',
    title: 'KitKat League Grand Decider & Cookie Cup',
    honorees: 'Chanel 3 (2-1 Win vs Retired FC)',
    summary:
      'The ultimate football showdown where Chanel 3 claimed victory 2-1 with clutch assists from Hongxiang and brilliant team defending.',
    chapterId: 'evt-2026-08-kitkat-league-decider',
    chapterLabel: 'Chapter 45.4',
  },
  {
    id: 'hof-ballon-dor',
    category: 'Football',
    era: 'Oct 2026 · 2F Football Awards',
    title: '2F Ballon D’Or & Ultimate Team Awards Ceremony',
    honorees: 'Golden Boot (Vincenzo Lee) · Golden Glove · Ultimate Team XI',
    summary:
      'The legendary end-of-season football awards ceremony featuring custom FIFA Ultimate Team XI cards, golden boots, and KitKat chocolate trophies.',
    chapterId: 'evt-2026-10-ballon-dor',
    chapterLabel: 'Chapter 55',
  },
];

const CATEGORIES: HallCategory[] = [
  'all',
  'Competitions',
  'Leadership & Service',
  'Football',
];

interface HallOfFamePageProps {
  students: MemberProfile[];
  onBackToOverview: () => void;
  onOpenChapterById: (eventId: string) => void;
  onOpenMembers: () => void;
}

export function HallOfFamePage({
  students,
  onBackToOverview,
  onOpenChapterById,
  onOpenMembers,
}: HallOfFamePageProps) {
  const [activeCategory, setActiveCategory] = useState<HallCategory>('all');

  const filteredEntries = useMemo(() => {
    if (activeCategory === 'all') return HONOUR_ENTRIES;
    return HONOUR_ENTRIES.filter((entry) => entry.category === activeCategory);
  }, [activeCategory]);

  const roleHoldersCount = useMemo(
    () =>
      students.filter((s) => s.leadership && s.leadership.trim() !== '-').length,
    [students]
  );

  return (
    <div aria-label="Hall Of Fame Directory">
      {/* Top Breadcrumb & Page Heading */}
      <div className="max-w-6xl mx-auto px-6 pt-12 pb-8 lg:pt-14">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-2 text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Overview</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Roll of Honour · 2025 — 2026
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
              Hall Of Fame: Honours, Leaders &amp; Milestones
            </h1>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Celebrating the competition podiums, elected class chairmen, peer support leaders, and representatives who gave 1 Francis 2025 and 2 Francis 2026 its character.
            </p>
          </div>

          <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
            Showing {filteredEntries.length} of {HONOUR_ENTRIES.length}{' '}
            {HONOUR_ENTRIES.length === 1 ? 'honour' : 'honours'}
          </span>
        </div>
      </div>

      {/* Summary Metrics & Category Filter Bar */}
      <section className="bg-limestone/60 border-y border-hairline">
        <div className="max-w-6xl mx-auto px-6 py-7 space-y-6">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-hairline">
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

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter Hall of Fame by category"
              className="inline-flex flex-wrap items-center p-1 bg-parchment rounded-md border border-hairline"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-paper text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat === 'all' ? 'All Honours' : cat}
                </button>
              ))}
            </div>

            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="text-xs text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                Show All Honours
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Honours Grid */}
      <section className="max-w-6xl mx-auto px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEntries.map((entry, idx) => (
            <article
              key={entry.id}
              className="p-6 bg-limestone/45 border border-hairline rounded-sm flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                  <span>{entry.era}</span>
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                </div>

                <h2 className="font-serif text-2xl font-medium leading-snug text-ink text-balance">
                  {entry.title}
                </h2>

                <p className="font-mono text-xs text-azure leading-relaxed">
                  {entry.honorees}
                </p>

                <p className="text-sm text-ink-muted leading-relaxed">
                  {entry.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-hairline">
                {entry.chapterId ? (
                  <button
                    type="button"
                    onClick={() => onOpenChapterById(entry.chapterId!)}
                    className="w-full inline-flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-azure transition-colors cursor-pointer"
                  >
                    <span>Read {entry.chapterLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenMembers}
                    className="w-full inline-flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-azure transition-colors cursor-pointer"
                  >
                    <span>View in Members Directory</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

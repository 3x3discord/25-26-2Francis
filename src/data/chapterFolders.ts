import { ChronicleEvent } from '../types/chronicle';
import { compareChronicleEvents } from './events';

export interface ChapterFolder {
  id: string;
  folderNumber: string;
  name: string;
  kicker: string;
  description: string;
  chapterIds: string[];
  excludedChapterIds?: string[];
  matchPattern: RegExp;
}

export const CHAPTER_FOLDERS: ChapterFolder[] = [
  {
    id: 'sec1-camp',
    folderNumber: '01',
    name: 'Sec 1 Camp',
    kicker: 'Outdoor Adventure · 2025',
    description:
      'Every chapter and shared memory involving our Secondary 1 cohort camp together as one united class.',
    chapterIds: [
      'evt-2025-08-first-camp',
      'evt-2025-08-camp-day2',
      'evt-2025-08-camp-day3',
      'evt-2025-08-camp-day4',
    ],
    matchPattern:
      /\b(sec\s*1\s*camp|sec1\s*camp|first\s+and\s+last\s+camp|camp\s+together|camp\s*site|campfire|camp)\b/i,
  },
  {
    id: 'inter-house-games',
    folderNumber: '02',
    name: 'Inter-House Games',
    kicker: 'House Competitions · 2025 – 2026',
    description:
      'From Secondary 1 Captain’s Ball clashes to our final Tchoukball Inter-House Games in Secondary 2.',
    chapterIds: [
      'evt-2025-03-ihg-captains-ball',
      'evt-2025-05-ihg-final',
      'evt-2026-03-tchoukball-day1',
      'evt-2026-04-tchoukball-day2',
    ],
    excludedChapterIds: ['evt-2026-05-last-day-sem-1'],
    matchPattern:
      /\b(inter-house\s*games|inter\s*house\s*games|ihg|captain[’']s\s*ball|captains\s*ball|tchoukball)\b/i,
  },
  {
    id: 'clc-appointment',
    folderNumber: '03',
    name: 'CLC Appointment',
    kicker: 'Class Leadership · 2025 – 2026',
    description:
      'Class Leadership Committee nominations, candidate elections, and official appointments across both years.',
    chapterIds: [
      'evt-2025-02-clc',
      'evt-2025-05-clc-candidates',
      'evt-2026-01-new-clcs',
    ],
    matchPattern:
      /\b(clc|clcs|vice-clc|vice-clcs|class\s+leadership\s+committee|class\s+chairmen)\b/i,
  },
  {
    id: 'group-projects',
    folderNumber: '04',
    name: 'Literature & Group Projects',
    kicker: 'Collaborative Work · 2025 – 2026',
    description:
      'Stage skits, late rehearsals, and shared academic projects from Literature WA1 to Perfecting Pratas.',
    chapterIds: [
      'evt-2025-03-lit-wa1',
      'evt-2026-01-perfecting-pratas',
      'evt-2026-05-last-group-projects',
      'evt-2026-05-sec2-lit-experience',
    ],
    matchPattern:
      /\b(literature|perfecting\s+pratas|group\s+projects?|wa1)\b/i,
  },
  {
    id: 'via-service',
    folderNumber: '05',
    name: 'VIA & Project Shine',
    kicker: 'Service & Gratitude · 2025 – 2026',
    description:
      'Project Shine and Values-In-Action chapters where the class served side by side across the campus and community.',
    chapterIds: [
      'evt-2025-05-project-shine',
      'evt-2025-07-first-via',
      'evt-2026-02-project-shine',
      'evt-2026-04-last-via',
      'evt-2026-07-final-project-shine',
      'evt-2026-08-chapter-46-2',
      'evt-2026-08-chapter-46-3',
    ],
    matchPattern: /\b(project\s+shine|values-in-action|via)\b/i,
  },
  {
    id: 'school-celebrations',
    folderNumber: '06',
    name: 'School Celebrations & Milestones',
    kicker: 'Cohort Gatherings · 2025 – 2026',
    description:
      'Orientation, National Day, Total Defence Day & CNY, NPCC Day, Founder’s Day, and returning as 2 Francis.',
    chapterIds: [
      'evt-2025-01',
      'evt-2025-08-national-day',
      'evt-2025-10-last-day-sec1',
      'evt-2026-01-returning-2-francis',
      'evt-2026-02-tdd-cny',
      'evt-2026-02-mrs-wang-birthday',
      'evt-2026-05-last-npcc-day',
      'evt-2026-05-last-founders-day',
      'evt-2026-05-first-2f-bouldering',
      'evt-2026-05-last-day-sem-1',
      'evt-2026-08-last-national-day',
      'evt-2026-09-last-teachers-day',
      'evt-2026-09-final-mid-autumn',
      'evt-2026-10-ldos-last-time',
      'evt-2026-10-the-final-day',
    ],
    matchPattern:
      /\b(orientation|national\s+day|total\s+defence|cny|npcc\s+day|founder[’']s\s+day|birthday|bouldering|teacher[’']s\s+day|mid-autumn)\b/i,
  },
  {
    id: 'kitkat-league-cookie-cup',
    folderNumber: '07',
    name: 'KitKat League & Cookie Cup',
    kicker: 'Class Football · 2026',
    description:
      'Every matchday, decider, and unforgettable football clash from the KitKat League and Cookie Cup.',
    chapterIds: [
      'evt-2026-07-kitkat-league-md1',
      'evt-2026-08-kitkat-league-md2',
      'evt-2026-08-kitkat-league-md3',
      'evt-2026-08-kitkat-league-decider',
      'evt-2026-10-ballon-dor',
    ],
    matchPattern: /\b(kitkat\s+league|cookie\s+cup)\b/i,
  },
];

export function getChaptersForFolder(
  folder: ChapterFolder,
  events: ChronicleEvent[]
): ChronicleEvent[] {
  const idSet = new Set(folder.chapterIds);
  const excludedSet = new Set(folder.excludedChapterIds ?? []);

  return events
    .filter((evt) => {
      if (excludedSet.has(evt.id)) return false;
      if (idSet.has(evt.id)) return true;
      const searchable = [
        evt.title,
        evt.subtitle,
        evt.excerpt,
        evt.location,
        evt.turningPoint,
        ...evt.narrative,
      ].join(' ');
      return folder.matchPattern.test(searchable);
    })
    .sort(compareChronicleEvents);
}

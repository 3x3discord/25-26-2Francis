export type EventTheme =
  | 'Beginnings'
  | 'Group Projects'
  | 'Class Events'
  | 'Competitions'
  | 'House-Related Events'
  | 'The Eventual End';

export interface EventPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  figureNumber: string;
  aspect?: '16:9' | '4:3';
  mediaType?: 'image' | 'video';
}

export interface EventNote {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface ChronicleEvent {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  dateISO: string; // YYYY-MM-DD between 2025-01-01 and 2026-12-31
  sortDateISO?: string; // Optional override used for chronological chapter ordering
  displayDate: string;
  year: 2025 | 2026;
  monthIndex: number; // 0..23 representing Jan 2025 (0) .. Dec 2026 (23)
  location: string;
  theme: EventTheme;
  readTime: string;
  excerpt: string;
  narrative: string[];
  pullQuote: string;
  pullQuoteAttribution?: string;
  people: string[];
  turningPoint: string;
  photos: EventPhoto[];
  initialAppreciations: number;
  isUserCreated?: boolean;
  visibility?: 'public' | 'private';
  hideReflections?: boolean;
  authorId?: string;
  authorName?: string;
  authorEmail?: string;
  isMine?: boolean;
  createdAtISO?: string;
}

export type TimelineScope = 'full' | 'community' | 'mine';

export type MemberCategory = 'Students' | 'Teachers';

export interface MemberProfile {
  id: string;
  indexNumber: number;
  name: string;
  nameCL?: string;
  preferredName?: string;
  category: MemberCategory;
  email?: string;
  cca?: string;
  birthday?: string;
  leadership?: string;
  tshirtNumber?: number | string;
  subject?: string;
  pigeonhole?: number | string;
  timeTaught?: string;
  role?: string;
  details?: string;
}

import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Crown,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ChronicleEvent, MemberProfile } from '../types/chronicle';

export type HallCategory =
  | 'all'
  | 'Leadership'
  | 'Competitions'
  | 'Football'
  | 'Legendary People';

export type CollectionId = Exclude<HallCategory, 'all'>;

export interface HonourEntry {
  id: string;
  category: 'Leadership' | 'Competitions' | 'Football';
  era: string;
  title: string;
  honorees: string;
  summary: string;
  chapterId?: string;
  chapterLabel?: string;
  featuredPhotoSrc?: string;
  featuredPhotoAlt?: string;
  featuredPhotoClassName?: string;
}

export const HONOUR_ENTRIES: HonourEntry[] = [
  {
    id: 'hof-clc-first',
    category: 'Leadership',
    era: '22 Feb 2025 · Inaugural Term',
    title: 'First Class Leadership Committee',
    honorees: 'Shane Ng (CLC) · Ni Pei-Che & Jude Loh (Vice-CLCs)',
    summary:
      'Elected in the first official class vote of Secondary 1—with Shane winning by a landslide alongside Pei Che and Jude to set the early tone for 1 Francis.',
    chapterId: 'evt-2025-02-clc',
    chapterLabel: 'Chapter 02',
    featuredPhotoSrc: '/assets/aistudio/IMG_0623_24cea790.jpeg',
    featuredPhotoAlt:
      'Chairman Shane receiving his Class Leadership Committee Certificate of Appointment with Form Teachers',
    featuredPhotoClassName: 'object-cover object-top',
  },
  {
    id: 'hof-clc-term2',
    category: 'Leadership',
    era: '21 May 2025 · Term 2 Mandate',
    title: 'Term 2 Class Leadership Trio',
    honorees: 'Jude Loh (CLC) · Ethan James Lim & Tristan Tay (Vice-CLCs)',
    summary:
      'Stepped forward mid-year to shoulder class governance and keep 1 Francis united through Term 3 activities, camp, and year-end examinations.',
    chapterId: 'evt-2025-05-clc-candidates',
    chapterLabel: 'Chapter 06',
    featuredPhotoSrc: '/assets/aistudio/634a7798-e897-44ec-8335-422fb417bebc_304a1a31.jpeg',
    featuredPhotoAlt:
      'CLC Candidates slide showing candidates Daryl, Tristan, Ethan Chong, Ignatius, and Ethan James alongside QNA and Voting QR codes',
    featuredPhotoClassName: 'object-cover object-center',
  },
  {
    id: 'hof-clc-2026',
    category: 'Leadership',
    era: '16 Jan 2026 · Secondary 2',
    title: '2026 Class Leadership Committee',
    honorees:
      'Yan Keng Hsiong (CLC) · Javier Ho (Vice-CLC Admin) · Ignatius Loy (Vice-CLC Student Engagement)',
    summary:
      'Led 2 Francis 2026 through Secondary 2 with structured administration, student engagement, and steady leadership toward our final year-end milestones.',
    chapterId: 'evt-2026-01-new-clcs',
    chapterLabel: 'Chapter 24',
    featuredPhotoSrc: '/assets/aistudio/IMG_1392_98c53ae1.jpeg',
    featuredPhotoAlt:
      'Keng Hsiong, Ignatius Loy, and Javier Ho standing in front of the classroom projector screen showing their 2026 Class Leadership Committee nominations',
    featuredPhotoClassName: 'object-contain',
  },
  {
    id: 'hof-psl-roll',
    category: 'Leadership',
    era: '5 February 2026 · Peer Support',
    title: 'Peer Support Leaders (PSLs)',
    honorees: 'Ethan Chong Jin Quan · Zavier Lok Cho Rui',
    summary:
      'Officially appointed on 5 February 2026 to champion peer well-being, look out for classmates, and support juniors across the school community.',
    chapterId: 'evt-2026-04-psl-appointment',
    chapterLabel: 'Chapter 26',
    featuredPhotoSrc: '/assets/aistudio/IMG_2723_2e294eb9.jpeg',
    featuredPhotoAlt:
      'Zavier and Ethan Chong nominated as 2 Francis’s Peer Support Leaders',
    featuredPhotoClassName: 'object-contain',
  },
  {
    id: 'hof-lit-roll',
    category: 'Leadership',
    era: '2025 – 2026 · Councillors',
    title: 'Councillor Cohort',
    honorees: 'Chua Hongxiang · Ethan James Lim · Zhang Haoyuan',
    summary:
      'Officially became Councillors and took stepping stones towards higher leadership positions after months of being a Leader-In-Training',
  },
  {
    id: 'hof-subject-reps',
    category: 'Leadership',
    era: '2025 – 2026 · Academic Ambassadors',
    title: 'Subject Representatives & Language Ambassadors',
    honorees:
      'Cyrus Hoe (Science) · Zavier Lok (Math) · Michael Chan (EL) · Kayden Chai (EL Amb.) · Ni Pei-Che & Zhang Haoyuan (CL Amb.) · Vincenzo Lee (Hist) · Tristan Tay & Zhang Baoyun (Geog)',
    summary:
      'Coordinated submissions, bridged communication between teachers and classmates, and upheld academic standards across every subject.',
  },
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
    featuredPhotoSrc: '/assets/aistudio/IMG_2949_a7c21478.jpeg',
    featuredPhotoAlt:
      'Chengxian from Chanel 3 preparing to fire a shot during Tchoukball Inter-House Games Day 1',
    featuredPhotoClassName: 'object-cover object-center',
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
    featuredPhotoSrc: '/assets/aistudio/IMG_2979_6b2ee719.jpeg',
    featuredPhotoAlt:
      'Chanel House teammates from 2 Francis posing with Mrs Wang outside TK Low Hall after Day 2 of the Tchoukball Inter-House Games',
    featuredPhotoClassName: 'object-cover object-center',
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
    featuredPhotoSrc: '/assets/aistudio/a174e487-d9c6-4684-b808-8e55bcd115c9_20851070.jpeg',
    featuredPhotoAlt:
      'KitKat League Matchday 2 results and standings table showing all four teams tied on 4 points',
    featuredPhotoClassName: 'object-contain',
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
    featuredPhotoSrc: '/assets/aistudio/IMG_5276_b48dc5f3.jpeg',
    featuredPhotoAlt:
      'Ballon D’Or grand prize winner smiling proudly with his KitKat trophy presented by 2F Football Association President Dylan Chai',
    featuredPhotoClassName: 'object-cover object-center',
  },
];

export interface LegendaryPerson {
  id: string;
  name: string;
  initials: string;
  roleLabel?: string;
  photoSrc?: string;
  photoClassName?: string;
  description?: string;
}

export const LEGENDARY_PEOPLE: LegendaryPerson[] = [
  {
    id: 'leg-zhang-baoyun',
    name: 'Zhang Baoyun',
    initials: 'ZB',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-19_at_4.48.49_PM_19cf38e2.png',
    photoClassName: 'scale-[1.36] object-[51%_51%]',
    description:
      'Known for always being available, Baoyun is consistently online on Multiple Platforms and does his best to help. As the Community Owner of the 2F WhatsApp community, he is admin in many chats and always there for a good conversation with others. Baoyun also helps to take pictures of many classmates in 2F and is a Powerhouse when it comes to arranging events for the class such as Mrs Wang’s Birthday and the 2F Ballon Dor. With such a thick resume, his place in the Hall Of Fame is undeniable.',
  },
  {
    id: 'leg-dylan-teo',
    name: 'Dylan Teo',
    initials: 'DT',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-19_at_4.50.02_PM_46f4908a.png',
    photoClassName: 'scale-[1.42] object-[50%_51%]',
    description:
      'Dylan Teo has always been a valued member of the class, as he is always ready to help others out and make strong memories together. Over these 2 years, He actively participates in conversations and spends his time with friends, be it online or talking over lunch at NEX. Dylan Teo has many qualities that has given him a leadership role in NPCC, while he continues to have a good, strong influence in 2 Francis. As one of the founding fathers of the class chats, Dylan Teo has made friends with many people and established his spot in the Hall Of Fame.',
  },
  {
    id: 'leg-ignatius-loy',
    name: 'Ignatius Loy',
    initials: 'IL',
    photoSrc: '/assets/aistudio/IMG_6444_cd4be299.jpeg',
    photoClassName: 'scale-[1.38] origin-[51.5%_50.6%]',
    description:
      'Ignatius was one of the original bright sparks in the class, with his Cheerful and Energetic personality. With Back-to-Back finals made in Inter-House Games and Earning a Vice-CLC Role in Secondary 2, Ignatius further solidified his spot as one of the class’s shining gems. While consistently spending time together with many classmates, he has forged many strong bonds with others and regularly has showed up for Kovan and Bouldering sessions, ultimately granting him a spot in the Hall Of Fame.',
  },
  {
    id: 'leg-shane-ng',
    name: 'Shane Ng',
    initials: 'SN',
    photoSrc: '/assets/aistudio/IMG_6445_966b9480.jpeg?v=2',
    photoClassName: 'object-bottom [transform:scale(1.76)_translateY(-13.8%)]',
    description:
      'Within the first few days of S1OP, Shane had already gained the class’s trust, and won the CLC Vote by a landslide. With his dedication for the class paired with his cheerful and passionate nature, Shane immediately became an irreplaceable figure among the class, and quickly buried a good image of himself into every teacher’s mind. Over the years, he was actively involved in discussions and was always ready to lend a helping hand. Developing into a loyal Tottenham Hotspurs supporter and a Scrabble Champion, Shane has earned a well-deserved spot in the Hall Of Fame.',
  },
  {
    id: 'leg-timothy-ho',
    name: 'Timothy Ho',
    initials: 'TH',
    photoSrc: '/assets/aistudio/IMG_6446_b43869f2.jpeg',
    photoClassName: '[transform:scale(1.42)_translate(-0.3%,-0.4%)]',
    description:
      'Timothy has always been an active member of the class, and is frequently seen as one of the class toppers for studies. With his burning passion for Bouldering, he started 2F bouldering, which has now became a popular class event for everyone to come together and boulder together. Timothy coaches newcomers in bouldering, and has only became better and better through relentless training. He has also been a community admin to post homework reminders, class matters and other activities many times to remind classmates, building a strong sense of togetherness within the class.',
  },
  {
    id: 'leg-chua-hongxiang',
    name: 'Chua Hongxiang',
    initials: 'CH',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-19_at_4.58.09_PM_54f6e9db.png?v=2',
    photoClassName: 'object-bottom [transform:scale(1.42)_translateY(-6.2%)]',
    description:
      'Hongxiang wasn’t the chatty type, but his presence made the class environment more light and friendly. He actively participated in football and class activities, and his personality got him a spot as a Leader-In-Training. Hongxiang played an integral part in making the Captain’s Ball final in Secondary 1, and as the team captain in the following year, he took Chanel to Tchoukball Gold. Frequently staying back after school to help out the class with decorations and to play football, Hongxiang’s approachable nature continued to show as he became a Councillor and a trusted person among the students and teachers. As he continues his journey towards Chanel House Captain, Hongxiang’s cheerfulness gets him a well-deserved spot in the Hall Of Fame.',
  },
  {
    id: 'leg-godwin-yeo',
    name: 'Godwin Yeo',
    initials: 'GY',
    photoSrc: '/assets/aistudio/IMG_6448_a06e2f5e.jpeg',
    photoClassName: '[transform:scale(1.24)_translate(-0.5%,-2.8%)]',
    description:
      'One of the class’s Original Fitness demons, Godwin built a reputation around physique and his maturity. Being able to connect instantly with classmates, he forged strong bonds with many people through games and fitness sessions. Despite having his own things ongoing, he constantly frees time for others, and is always available if you need some sort of help. With such a strong character and fun nature, Godwin’s place in the Hall Of Fame speaks for itself.',
  },
  {
    id: 'leg-jayden-kuek',
    name: 'Jayden Kuek',
    initials: 'JK',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-19_at_5.00.40_PM_1659cc16.png?v=2',
    photoClassName: 'object-bottom [transform:scale(1.44)_translate(-0.6%,-7.5%)]',
    description:
      'Jayden has been a hardworking member of the class, studying hard in calls and also texting regularly to help out. With his insane yo-yo skills, he has won prizes in competitions and even performed in school for the Elderly during the class’s Secondary 2 VIA. As a Leader-In-Training in Secondary 1, Jayden has also demonstrated good conduct in school. While continuing to develop his Table Tennis and Yo-Yo skills, Jayden has gotten his well-earned spot in the Hall Of Fame.',
  },
  {
    id: 'leg-mason-ng',
    name: 'Mason Ng',
    initials: 'MN',
    photoSrc: '/assets/aistudio/IMG_6450_4ec37ce2.jpeg',
    photoClassName: '[transform:scale(1.24)_translate(-1.6%,0.1%)]',
    description:
      'Mason has always been an active member among the class, and brings a cheerful vibe to conversations. With his love for pizzas, he’s also gotten the nickname “Pizzaman”. Mason has also played Brawl Stars for very long and has became a regular pro, while playing other games with friends such as Roblox and FC Mobile. He is also infamously known as a “choker” in music group projects, for his performances in both the Gamelan and “Someone You Loved” performances in Secondary Two.',
  },
  {
    id: 'leg-kayden-chai',
    name: 'Kayden Chai',
    initials: 'KC',
    photoSrc: '/assets/aistudio/IMG_6451_a460f9e2.jpeg',
    photoClassName: '[transform:scale(1.24)_translate(-1.0%,-1.2%)]',
    description:
      'Kayden was a star in the class from the start, often cracking jokes and making the class laugh frequently during lessons. As an OG in school football, he also hosted football sessions at Kovan, immediately becoming an important member of the class. Kayden was nominated as a Marist Ambassador in Secondary 1, and has carried that title with him throughout the years. He is also always ready to lend a helping hand both online and in person, resulting in him becoming the class’s first ever “Silencer”. With one of his final stunts being during a Mr Chia lesson, where he wore a diddy mask and waved to Mr Chia, Kayden forged many cheerful memories in our minds during lessons and Football. With such a positive impact on the class, Kayden’s place in the Hall Of Fame was inevitable.',
  },
  {
    id: 'leg-isaac-lee',
    name: 'Isaac Lee',
    initials: 'IL',
    photoSrc: '/assets/aistudio/IMG_6452_e84cf057.jpeg',
    photoClassName: '[transform:scale(1.44)_translate(-1.3%,-2.1%)]',
    description:
      'Isaac carried a positive attitude and strong affection towards ducks into the class, where his cheerfulness quickly became a huge part in conversations. He slowly became an approachable figure in the classroom, earning his spot as the HCL rep. As a Catholic, Isaac had great qualities and a good influence over others, helping the class build a strong camaraderie within each other. His cheerful personality was also caught on camera when he spoke well about Mr Lee, and did a clapping gesture which became a class meme. Spending time together with friends, Isaac only became more and more loved among the class, and his time spent as a Community Admin only further supports his place in the Hall Of Fame.',
  },
  {
    id: 'leg-lim-chengxian',
    name: 'Lim Chengxian',
    initials: 'LC',
    photoSrc: '/assets/aistudio/IMG_6453_25b0f5cb.jpeg',
    photoClassName: '[transform:scale(1.28)_translate(-2.9%,-1.1%)]',
    description:
      'Chengxian started off as a quiet member, but slowly became more comfortable with the community around him. Soon, he became good friends with many people and went out together frequently for lunch or even just for fun. His positivity was felt in the class’s atmosphere, as his jokes would often lighten the mood and make people laugh. His enthusiastic personality made him a Leader-In-Training and also the Basketball Captain, and his athleticism earned him a IHG Gold in Tchoukball. With clutch basketball shots in NSG, Chengxian also became champions in a Batam basketball competition for Singapore, through his determination and hard work for his sports. “Ahmad” was also an iconic figure in 2F, while Chengxian’s Strong friendships and friendly nature secures his spot in the Hall Of Fame.',
  },
  {
    id: 'leg-daryl-chan',
    name: 'Daryl Chan',
    initials: 'DC',
    photoSrc: '/assets/aistudio/IMG_6470_42cb946e.jpeg',
    photoClassName: 'scale-[1.33] object-[50%_51%]',
    description:
      'Daryl was a standout student from the very beginning, already earning early "CLC" shouts and making friends from the beginning. In classes, he\'d make jokes and infamously gave Mr Chia his famous line "Daryl Get Out." Throughout these 2 years, he\'s comforted people and gone out of his own way to help others countless times. With funny football moments and nicknames such as “Daryl Nunez” and “Kenny Daryl”, Daryl has gotten a well-deserved spot in the prestigious Hall Of Fame.',
  },
  {
    id: 'leg-zavier-lok',
    name: 'Zavier Lok',
    initials: 'ZL',
    photoSrc: '/assets/aistudio/IMG_6471_f64c46cb.jpeg',
    photoClassName: '[transform:scale(1.48)_translate(-0.6%,-3.1%)]',
    description:
      'Zavier was a great person among the class, frequently hooking up conversations and discussions. Beyond the classroom, he would spend time with many people, and often have a lot of fun together. Soon, his reward for the special memories would come, as he was nominated as 2 Francis\'s Peer Support Leader(PSL). While continuing to grind sports, Yishun Boy Zavier continues to make a strong impact on the class, granting him a spot in the Hall Of Fame.',
  },
  {
    id: 'leg-bryan-zhang',
    name: 'Bryan Zhang',
    initials: 'BZ',
    photoSrc: '/assets/aistudio/IMG_6474_ccaf73fd.jpeg',
    photoClassName: '[transform:scale(1.44)_translate(0.1%,-0.8%)]',
    description:
      'Bryan has always been an enthusiastic person in the class, and that led to many bursts of laughter, especially in the back row. His cheerful personality got him a spot into the Council, as he continues to work as a councillor and lights up people\'s days. The ability to make you forget how bad your day started, while effortlessly lifting up your days is something truly special. With his support for others, ebullient spirit, and love for Tennis, Bryan easily gets into the Hall Of Fame.',
  },
  {
    id: 'leg-clyde-tan',
    name: 'Clyde Tan',
    initials: 'CT',
    photoSrc: '/assets/aistudio/IMG_6477_284e0de8.jpeg',
    photoClassName: '[transform:scale(1.38)_translate(-2.1%,-3.4%)]',
    description:
      'Clyde may not be the loudest or the most popular, but he\'s been helping the class from the very beginning. From the Early Secondary 1 days, to Secondary 2 CNY Preparations, he\'s been there in the background from the very start. Even without getting the credit he deserves, he still carries out his duties flawlessly, such as turning off the 2F projector daily after school throughout this year. Hence, Clyde is inducted into the Hall Of Fame, which is only a small part of the credit he fully deserves.',
  },
  {
    id: 'leg-veyron-go',
    name: 'Veyron Go',
    initials: 'VG',
    photoSrc: '/assets/aistudio/IMG_6475_3550c169.jpeg',
    photoClassName: '[transform:scale(1.40)_translate(-2.4%,-3.5%)]',
    description:
      "Veyron never backs down from football discussions and gives many different jokes during conversations, making him a joy to be around. In classes, the people he sits with are always the loudest, as they talk about the most random things ever. Beyond discussions, Veyron also crushes his Chinese exams and famously got 64(bargaining for 66)/70 in the secondary 1 EYE Chinese exam. Although not many people know him well, Veyron's hardworking and fun personality earns him a spot in the Hall Of Fame.",
  },
  {
    id: 'leg-ethan-james-lim',
    name: 'Ethan James Lim',
    initials: 'EL',
    photoSrc: '/assets/aistudio/IMG_6522_adaa2356.jpeg',
    photoClassName: '[transform:scale(1.62)_translate(-5.4%,-12.1%)]',
    description:
      'Ethan James is a certified cat lover, and often likes to slander ducks in chats. Despite many "femboy" comments here and there, He always carries a huge smile on his face, and never backs down from challenges. His joyous nature has gotten him a spot in the Council, and he has only grown from there. As Ethan/James continues to be a positive influence among the class, he gets the 18th and final spot in the 2 Francis Hall Of Fame.',
  },
];

interface CollectionMeta {
  id: CollectionId;
  number: string;
  title: string;
  description: string;
  countLabel: string;
  ctaLabel: string;
  accent: 'gold' | 'azure';
  icon: typeof Crown;
}

const ACCENT_STYLES = {
  gold: {
    topBorder: 'border-t-[#E8B949]',
    activeRing: 'ring-1 ring-[#E8B949]/65 border-[#E8B949]/45',
    hoverBorder: 'hover:border-[#E8B949]/50',
    numberText: 'text-[#E8B949]',
    iconBox: 'border-[#E8B949]/35 bg-[#E8B949]/10 text-[#E8B949]',
    ctaText: 'text-[#E8B949]',
    tabActive: 'bg-[#E8B949]/15 text-[#F6D67E] border-[#E8B949]/50',
  },
  azure: {
    topBorder: 'border-t-[#6DB5FF]',
    activeRing: 'ring-1 ring-[#6DB5FF]/65 border-[#6DB5FF]/45',
    hoverBorder: 'hover:border-[#6DB5FF]/50',
    numberText: 'text-[#6DB5FF]',
    iconBox: 'border-[#6DB5FF]/35 bg-[#6DB5FF]/10 text-[#6DB5FF]',
    ctaText: 'text-[#6DB5FF]',
    tabActive: 'bg-[#6DB5FF]/15 text-[#B4DAFF] border-[#6DB5FF]/50',
  },
} as const;

interface HallOfFamePageProps {
  students: MemberProfile[];
  events?: ChronicleEvent[];
  onBackToOverview: () => void;
  onOpenChapterById: (eventId: string) => void;
  onOpenMembers: () => void;
}

export function HallOfFamePage({
  students,
  events = [],
  onBackToOverview,
  onOpenChapterById,
  onOpenMembers,
}: HallOfFamePageProps) {
  const [activeCollection, setActiveCollection] = useState<HallCategory | null>(null);
  const detailSectionRef = useRef<HTMLElement>(null);

  const leadershipCount = useMemo(
    () => HONOUR_ENTRIES.filter((e) => e.category === 'Leadership').length,
    []
  );
  const competitionsCount = useMemo(
    () => HONOUR_ENTRIES.filter((e) => e.category === 'Competitions').length,
    []
  );
  const footballCount = useMemo(
    () => HONOUR_ENTRIES.filter((e) => e.category === 'Football').length,
    []
  );

  const roleHolders = useMemo(
    () => students.filter((s) => s.leadership && s.leadership.trim() !== '-'),
    [students]
  );

  const collections: CollectionMeta[] = useMemo(
    () => [
      {
        id: 'Leadership',
        number: '01',
        title: 'Leadership',
        description:
          'A collection recognising our elected Class Leadership Committees, Peer Support Leaders, Councillors, and subject ambassadors who guided the class.',
        countLabel: `${leadershipCount} Inducted Honours`,
        ctaLabel: 'Explore Leaders',
        accent: 'gold',
        icon: Crown,
      },
      {
        id: 'Competitions',
        number: '02',
        title: 'Competitions',
        description:
          'A collection celebrating podium finishes, championship finals, and Chanel House spirit across Marist’s Fist and Inter-House Games.',
        countLabel: `${competitionsCount} Honours`,
        ctaLabel: 'Explore Honours',
        accent: 'gold',
        icon: Trophy,
      },
      {
        id: 'Football',
        number: '03',
        title: 'Football',
        description:
          'A collection capturing every KitKat League matchday, the Grand Decider & Cookie Cup, and our 2F Ballon D’Or & Ultimate Team awards ceremony.',
        countLabel: `${footballCount} Milestones`,
        ctaLabel: 'Explore Football',
        accent: 'azure',
        icon: Award,
      },
      {
        id: 'Legendary People',
        number: '04',
        title: 'Legendary People',
        description:
          'A collection of classmates recognised for standout leadership, sportsmanship, memorable moments, and lasting contributions to 2 Francis 2026.',
        countLabel: `${LEGENDARY_PEOPLE.length} Profiles`,
        ctaLabel: 'Explore People',
        accent: 'azure',
        icon: Sparkles,
      },
    ],
    [leadershipCount, competitionsCount, footballCount]
  );

  const handleSelectCollection = (category: HallCategory) => {
    setActiveCollection(category);
    requestAnimationFrame(() => {
      detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const activeCollectionMeta = useMemo(
    () => collections.find((c) => c.id === activeCollection) ?? null,
    [collections, activeCollection]
  );

  const filteredHonours = useMemo(() => {
    if (!activeCollection || activeCollection === 'Legendary People') {
      return [];
    }
    if (activeCollection === 'all') {
      return HONOUR_ENTRIES;
    }
    return HONOUR_ENTRIES.filter((entry) => entry.category === activeCollection);
  }, [activeCollection]);

  const eventsById = useMemo(() => {
    const map = new Map<string, ChronicleEvent>();
    for (const evt of events) {
      map.set(evt.id, evt);
    }
    return map;
  }, [events]);

  return (
    <div aria-label="Hall Of Fame Collections" className="pb-16 lg:pb-20">
      {/* Top Breadcrumb & Collection Heading */}
      <div className="max-w-6xl mx-auto px-6 pt-10 pb-8 lg:pt-12">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-2 text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Back to Overview</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E8B949]">
              Recognition Categories · 2025 — 2026
            </p>
            <h1 className="mt-2 font-serif italic text-3xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
              Select a Hall of Fame Collection
            </h1>
            <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
              Choose a collection below to explore the leaders, podium moments, football legends, and people who shaped 1 Francis 2025 and 2 Francis 2026.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSelectCollection('all')}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-ink bg-limestone/80 hover:bg-parchment border border-hairline rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
          >
            <span>Browse All {HONOUR_ENTRIES.length} Honours</span>
            <ArrowRight className="w-3.5 h-3.5 text-azure" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* 2x2 Hall of Fame Collection Grid */}
      <section aria-label="Hall of Fame Categories" className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {collections.map((collection) => {
            const Icon = collection.icon;
            const styles = ACCENT_STYLES[collection.accent];
            const isSelected = activeCollection === collection.id;

            return (
              <button
                key={collection.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectCollection(collection.id)}
                className={`group text-left p-7 sm:p-8 min-h-[250px] bg-limestone/65 hover:bg-limestone border border-hairline border-t-2 ${styles.topBorder} ${
                  isSelected ? styles.activeRing : styles.hoverBorder
                } rounded-md flex flex-col justify-between transition-[background-color,border-color,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`font-mono text-xs font-medium tracking-wider tabular-nums ${styles.numberText}`}
                    >
                      {collection.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-md border shrink-0 transition-transform duration-200 group-hover:scale-105 ${styles.iconBox}`}
                    >
                      <Icon className="w-4.5 h-4.5" strokeWidth={1.75} />
                    </span>
                  </div>

                  <h2 className="mt-5 font-serif italic text-3xl sm:text-[2.15rem] font-semibold leading-tight tracking-tight text-ink">
                    {collection.title}
                  </h2>

                  <p className="mt-3 text-sm text-ink-muted leading-relaxed max-w-md">
                    {collection.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-hairline/80 flex items-center justify-between gap-4">
                  <span className="text-xs text-ink-muted tabular-nums">
                    {collection.countLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider whitespace-nowrap shrink-0 ${styles.ctaText}`}
                  >
                    <span>{collection.ctaLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet Summary Metrics Strip */}
      <section className="max-w-6xl mx-auto px-6 mt-10">
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-7 border-y border-hairline">
          <div className="flex items-start gap-3.5">
            <Trophy className="w-5 h-5 text-[#E8B949] shrink-0 mt-0.5" strokeWidth={1.75} />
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
            <Shield className="w-5 h-5 text-[#E8B949] shrink-0 mt-0.5" strokeWidth={1.75} />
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
            <Users className="w-5 h-5 text-azure shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                2026 Appointed Role-Holders
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-medium text-ink tabular-nums">
                {roleHolders.length} Student Leaders &amp; Reps
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Selected Collection Detail View */}
      {activeCollection !== null && (
        <section
          ref={detailSectionRef}
          aria-label="Selected Hall of Fame Collection Details"
          className="max-w-6xl mx-auto px-6 pt-12 scroll-mt-20"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-hairline">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-ink-muted">
                <button
                  type="button"
                  onClick={() => setActiveCollection(null)}
                  className="inline-flex items-center gap-1.5 text-azure hover:underline underline-offset-4 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Close View</span>
                </button>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeCollectionMeta
                    ? `Collection ${activeCollectionMeta.number}`
                    : 'All Collections'}
                </span>
              </div>
              <h2 className="mt-2 font-serif italic text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                {activeCollection === 'all' ? 'All Honours' : activeCollection}
              </h2>
            </div>

            <div
              role="group"
              aria-label="Switch Hall of Fame collection"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setActiveCollection('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCollection === 'all'
                    ? 'bg-parchment text-ink border-azure/60'
                    : 'bg-limestone/40 text-ink-muted border-hairline hover:text-ink'
                }`}
              >
                All ({HONOUR_ENTRIES.length})
              </button>
              {collections.map((c) => {
                const isCurrent = activeCollection === c.id;
                const styles = ACCENT_STYLES[c.accent];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCollection(c.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      isCurrent
                        ? styles.tabActive
                        : 'bg-limestone/40 text-ink-muted border-hairline hover:text-ink'
                    }`}
                  >
                    {c.number} {c.title}
                  </button>
                );
              })}
            </div>
          </div>

          {activeCollection === 'Legendary People' ? (
            <div className="pt-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-ink-muted max-w-2xl leading-relaxed whitespace-pre-line">
                  {'Some Classes remain as memories, but the people behind them make the history worth remembering.\n\nThe Hall of Fame is dedicated to recognising the individuals who have left their mark on 2 Francis.'}
                </p>
                <button
                  type="button"
                  onClick={onOpenMembers}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-ink bg-limestone/80 hover:bg-parchment border border-hairline rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                >
                  <span>Open Members Directory</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-azure" strokeWidth={1.75} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {LEGENDARY_PEOPLE.map((person, idx) => (
                  <article
                    key={person.id}
                    className="relative p-7 sm:p-8 bg-limestone/60 border border-hairline border-t-2 border-t-[#E8B949] rounded-md flex flex-col items-center h-full [content-visibility:auto] [contain-intrinsic-size:auto_340px]"
                  >
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#E8B949]">
                      <Award className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      <span>{person.roleLabel ?? 'Hall Of Famer'}</span>
                    </p>

                    <div className="mt-5 w-28 h-28 rounded-full border-2 border-[#E8B949]/90 shadow-[0_0_24px_rgba(232,185,73,0.18)] overflow-hidden bg-paper flex items-center justify-center shrink-0">
                      {person.photoSrc ? (
                        <img
                          src={person.photoSrc}
                          alt={person.name}
                          loading={idx < 3 ? 'eager' : 'lazy'}
                          decoding="async"
                          fetchPriority={idx < 3 ? 'high' : 'auto'}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${person.photoClassName ?? ''}`}
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="font-serif text-3xl font-semibold tracking-wider text-[#E8B949]/85 select-none"
                        >
                          {person.initials}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 font-serif text-2xl font-semibold tracking-tight text-ink text-center">
                      {person.name}
                    </h3>

                    <div
                      aria-hidden="true"
                      className="my-4 w-20 h-px bg-gradient-to-r from-transparent via-[#E8B949]/65 to-transparent"
                    />

                    {person.description ? (
                      <p className="w-full text-sm text-ink-muted leading-relaxed">
                        {person.description}
                      </p>
                    ) : (
                      <p className="w-full text-sm italic text-ink-muted/65 text-center leading-relaxed">
                        Photo and description coming soon.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHonours.map((entry, idx) => {
                const isGold =
                  entry.category === 'Leadership' || entry.category === 'Competitions';
                const topEdge = isGold ? 'border-t-[#E8B949]' : 'border-t-[#6DB5FF]';
                const honoreeColor = isGold ? 'text-[#E8B949]' : 'text-azure';
                const linkedChapter = entry.chapterId
                  ? eventsById.get(entry.chapterId)
                  : undefined;
                const fallbackPhoto = linkedChapter?.photos.find(
                  (p) => p.mediaType !== 'video'
                );
                const photoSrc = entry.featuredPhotoSrc ?? fallbackPhoto?.src;
                const photoAlt =
                  entry.featuredPhotoAlt ?? fallbackPhoto?.alt ?? entry.title;
                const photoClassName =
                  entry.featuredPhotoClassName ?? 'object-cover object-center';

                return (
                  <article
                    key={entry.id}
                    className={`p-6 bg-limestone/50 border border-hairline border-t-2 ${topEdge} rounded-md flex flex-col gap-5 ${
                      photoSrc ? 'h-full' : 'self-start'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                        <span className="truncate">{entry.era}</span>
                        <span className="shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl font-medium leading-snug text-ink text-balance">
                        {entry.title}
                      </h3>

                      <p className={`font-mono text-xs leading-relaxed ${honoreeColor}`}>
                        {entry.honorees}
                      </p>

                      <p className="text-sm text-ink-muted leading-relaxed">
                        {entry.summary}
                      </p>
                    </div>

                    <div className="mt-auto space-y-4">
                      <div className="pt-4 border-t border-hairline/80">
                        {entry.chapterId ? (
                          <button
                            type="button"
                            onClick={() => onOpenChapterById(entry.chapterId!)}
                            className="w-full inline-flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink transition-colors cursor-pointer"
                          >
                            <span>Read {entry.chapterLabel}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenMembers}
                            className="w-full inline-flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink transition-colors cursor-pointer"
                          >
                            <span>View in Members Directory</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          </button>
                        )}
                      </div>

                      {photoSrc && (
                        <button
                          type="button"
                          onClick={
                            entry.chapterId
                              ? () => onOpenChapterById(entry.chapterId!)
                              : onOpenMembers
                          }
                          aria-label={`Open ${entry.chapterLabel ?? entry.title}`}
                          className="group/photo block w-full aspect-[4/3] rounded-sm overflow-hidden border border-hairline/80 bg-paper/75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                        >
                          <img
                            src={photoSrc}
                            alt={photoAlt}
                            loading={idx < 3 ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full transition-transform duration-300 group-hover/photo:scale-[1.03] ${photoClassName}`}
                          />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

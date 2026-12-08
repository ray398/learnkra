export type LanguageCode = 'en' | 'sw' | 'ki' | 'luo' | 'guz' | 'kln' | 'kam';

export type LocalizedText = Record<LanguageCode, string>;

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  regionHint: string;
  greeting: string;
  praise: string;
}

export type ActiveTab = 'learn' | 'lab' | 'glossary' | 'badges';

export interface StorySlide {
  mascotMood: 'guide' | 'celebrate';
  headline: LocalizedText;
  body: LocalizedText;
  kenyanExample: LocalizedText;
  keyTakeaway: LocalizedText;
}

export interface McqQuestion {
  id: string;
  type: 'mcq';
  prompt: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface TrueMythQuestion {
  id: string;
  type: 'true_myth';
  statement: LocalizedText;
  isTrue: boolean;
  explanation: LocalizedText;
}

export interface MatchPair {
  id: string;
  left: LocalizedText;
  right: LocalizedText;
}

export interface MatchQuestion {
  id: string;
  type: 'match';
  prompt: LocalizedText;
  pairs: MatchPair[];
  explanation: LocalizedText;
}

export type LessonQuestion = McqQuestion | TrueMythQuestion | MatchQuestion;

export interface Lesson {
  id: string;
  unitId: string;
  orderInUnit: number;
  xpReward: number;
  estimatedMinutes: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  story: StorySlide;
  questions: LessonQuestion[];
}

export interface Unit {
  id: string;
  number: number;
  accent: 'emerald' | 'sky' | 'amber' | 'rose' | 'teal';
  title: LocalizedText;
  description: LocalizedText;
  illustration?: string;
  lessons: Lesson[];
}

export interface GlossaryTerm {
  id: string;
  acronym: string;
  category: 'basics' | 'paye' | 'business' | 'everyday' | 'compliance';
  term: LocalizedText;
  plainMeaning: LocalizedText;
  example: LocalizedText;
}

export type BadgeId =
  | 'first_lesson'
  | 'unit1_pin_master'
  | 'paye_myth_buster'
  | 'biashara_boss'
  | 'multilingual_citizen'
  | 'perfect_quiz'
  | 'tax_lab_explorer'
  | 'ushuru_champion';

export interface UserProgress {
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  completedLessons: Record<string, { bestAccuracy: number; completions: number; completedAt: string }>;
  languagesExplored: LanguageCode[];
  taxLabUsed: boolean;
  perfectQuizzes: number;
}

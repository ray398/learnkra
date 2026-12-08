import type { BadgeId, LanguageCode, Unit, UserProgress } from '../types';

export const PROGRESS_STORAGE_KEY = 'ushuruquest_progress_v1';
export const LANGUAGE_STORAGE_KEY = 'ushuruquest_language_v1';

export function createInitialProgress(initialLanguage: LanguageCode = 'en'): UserProgress {
  return {
    xp: 0,
    streak: 0,
    hearts: 5,
    maxHearts: 5,
    completedLessons: {},
    languagesExplored: [initialLanguage],
    taxLabUsed: false,
    perfectQuizzes: 0,
  };
}

export function recordLessonCompletion(
  progress: UserProgress,
  params: {
    lessonId: string;
    earnedXp: number;
    accuracy: number;
    perfect: boolean;
  }
): UserProgress {
  const existing = progress.completedLessons[params.lessonId];
  const isFirstCompletion = !existing;
  const xpAward = isFirstCompletion ? params.earnedXp : Math.round(params.earnedXp * 0.5);

  return {
    ...progress,
    xp: progress.xp + xpAward,
    streak: progress.streak === 0 ? 1 : isFirstCompletion ? progress.streak + 1 : progress.streak,
    hearts: Math.min(progress.maxHearts, Math.max(progress.hearts, 1)),
    perfectQuizzes: params.perfect ? progress.perfectQuizzes + 1 : progress.perfectQuizzes,
    completedLessons: {
      ...progress.completedLessons,
      [params.lessonId]: {
        bestAccuracy: existing ? Math.max(existing.bestAccuracy, params.accuracy) : params.accuracy,
        completions: existing ? existing.completions + 1 : 1,
        completedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordLanguageExplored(progress: UserProgress, lang: LanguageCode): UserProgress {
  if (progress.languagesExplored.includes(lang)) {
    return progress;
  }
  return {
    ...progress,
    languagesExplored: [...progress.languagesExplored, lang],
  };
}

export function recordTaxLabUsed(progress: UserProgress): UserProgress {
  if (progress.taxLabUsed) {
    return progress;
  }
  return {
    ...progress,
    taxLabUsed: true,
    xp: progress.xp + 10,
  };
}

export function deductHeart(progress: UserProgress): UserProgress {
  return {
    ...progress,
    hearts: Math.max(0, progress.hearts - 1),
  };
}

export function refillHearts(progress: UserProgress): UserProgress {
  return {
    ...progress,
    hearts: progress.maxHearts,
  };
}

export function computeUnlockedBadges(progress: UserProgress, units: Unit[]): BadgeId[] {
  const unlocked: BadgeId[] = [];
  const completedIds = Object.keys(progress.completedLessons);

  if (completedIds.length >= 1) {
    unlocked.push('first_lesson');
  }

  const unit1 = units.find((u) => u.id === 'unit-1');
  if (unit1 && unit1.lessons.every((l) => Boolean(progress.completedLessons[l.id]))) {
    unlocked.push('unit1_pin_master');
  }

  const unit2 = units.find((u) => u.id === 'unit-2');
  if (unit2 && unit2.lessons.every((l) => Boolean(progress.completedLessons[l.id]))) {
    unlocked.push('paye_myth_buster');
  }

  const unit4 = units.find((u) => u.id === 'unit-4');
  if (unit4 && unit4.lessons.every((l) => Boolean(progress.completedLessons[l.id]))) {
    unlocked.push('biashara_boss');
  }

  if (progress.languagesExplored.length >= 2) {
    unlocked.push('multilingual_citizen');
  }

  if (progress.perfectQuizzes >= 1) {
    unlocked.push('perfect_quiz');
  }

  if (progress.taxLabUsed) {
    unlocked.push('tax_lab_explorer');
  }

  const totalLessons = units.reduce((sum, u) => sum + u.lessons.length, 0);
  if (totalLessons > 0 && completedIds.length >= totalLessons) {
    unlocked.push('ushuru_champion');
  }

  return unlocked;
}

export function getNextRecommendedLessonId(progress: UserProgress, units: Unit[]): string {
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (!progress.completedLessons[lesson.id]) {
        return lesson.id;
      }
    }
  }
  return units[0]?.lessons[0]?.id ?? 'u1-l1';
}

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
      completedLessons: parsed.completedLessons ?? {},
      languagesExplored: Array.isArray(parsed.languagesExplored) && parsed.languagesExplored.length > 0
        ? parsed.languagesExplored
        : ['en'],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures gracefully
  }
}

export function loadLanguage(): LanguageCode {
  const valid: LanguageCode[] = ['en', 'sw', 'ki', 'luo', 'guz', 'kln', 'kam'];
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
    if (raw && valid.includes(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage failures
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage failures
  }
}

import { useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw } from 'lucide-react';
import type { LanguageCode, Unit, UserProgress } from '../types';
import { BADGE_DEFINITIONS } from '../data/curriculum';
import { LANGUAGES, t, UI_TEXT } from '../data/languages';
import { computeUnlockedBadges } from '../utils/progress';

interface BadgesViewProps {
  language: LanguageCode;
  progress: UserProgress;
  units: Unit[];
  onResetProgress: () => void;
}

export function BadgesView({
  language,
  progress,
  units,
  onResetProgress,
}: BadgesViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const unlockedIds = computeUnlockedBadges(progress, units);
  const totalLessons = units.reduce((sum, u) => sum + u.lessons.length, 0);
  const completedLessons = Object.keys(progress.completedLessons).length;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#141916]">
            {t(UI_TEXT.badgesTitle, language)}
          </h1>
          <p className="mt-1.5 text-[15px] text-[#4A5550] max-w-2xl">
            {t(UI_TEXT.badgesSubtitle, language)}
          </p>
        </div>

        <div className="text-sm font-mono-nums font-semibold text-[#15803D]">
          {unlockedIds.length} / {BADGE_DEFINITIONS.length} Unlocked
        </div>
      </div>

      {/* Summary Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E9E4] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4A5550]">{t(UI_TEXT.xpLabel, language)}</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-[#B45309]">{progress.xp}</p>
        </div>
        <div className="bg-white border border-[#E5E9E4] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4A5550]">
            {t(UI_TEXT.lessonsCompleted, language)}
          </p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-[#15803D]">
            {completedLessons}/{totalLessons}
          </p>
        </div>
        <div className="bg-white border border-[#E5E9E4] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4A5550]">Languages Explored</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-[#141916]">
            {progress.languagesExplored.length}/{LANGUAGES.length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E9E4] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4A5550]">Perfect Quizzes</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-[#0369A1]">
            {progress.perfectQuizzes}
          </p>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {BADGE_DEFINITIONS.map((badge) => {
          const isUnlocked = unlockedIds.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                isUnlocked
                  ? 'bg-white border-[#15803D]/40'
                  : 'bg-[#F5F7F4] border-[#E5E9E4] opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      isUnlocked
                        ? 'bg-emerald-50 text-[#15803D]'
                        : 'bg-[#E7ECE6] text-[#6B7670]'
                    }`}
                  >
                    {isUnlocked ? (
                      <Award className="w-6 h-6" aria-hidden="true" />
                    ) : (
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isUnlocked ? 'text-[#15803D]' : 'text-[#6B7670]'
                    }`}
                  >
                    {isUnlocked && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{isUnlocked ? 'Unlocked' : 'Locked'}</span>
                  </span>
                </div>

                <h2 className="mt-4 font-display text-base font-bold text-[#141916]">
                  {t(badge.title, language)}
                </h2>
                <p className="mt-1 text-xs text-[#4A5550] leading-relaxed">
                  {t(badge.description, language)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safe 2-step Progress Reset Control */}
      <div className="pt-6 border-t border-[#E5E9E4] flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#6B7670]">
          Progress is saved automatically on this device.
        </p>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5550] hover:text-[#DC2626] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(UI_TEXT.resetProgress, language)}</span>
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#DC2626]">
              Clear all XP and completed lessons?
            </span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmingReset(false);
              }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="px-3 py-1.5 text-xs font-semibold text-[#4A5550] bg-white border border-[#D4DDD3] rounded-lg"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

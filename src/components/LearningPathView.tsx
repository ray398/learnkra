import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  Check,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Star,
  Zap,
} from 'lucide-react';
import type { LanguageCode, Unit, UserProgress } from '../types';
import { ASSETS, getLanguageOption, LANGUAGES, t, UI_TEXT } from '../data/languages';
import { getNextRecommendedLessonId } from '../utils/progress';

interface LearningPathViewProps {
  units: Unit[];
  language: LanguageCode;
  progress: UserProgress;
  onSelectLanguage: (code: LanguageCode) => void;
  onStartLesson: (lessonId: string) => void;
  onRefillHearts: () => void;
  onOpenTaxLab: () => void;
}

const UNIT_ACCENT_STYLES: Record<
  Unit['accent'],
  { headerBg: string; headerBorder: string; numColor: string; barFill: string }
> = {
  emerald: {
    headerBg: 'bg-[#15803D]',
    headerBorder: 'border-[#166534]',
    numColor: 'text-emerald-100',
    barFill: 'bg-[#15803D]',
  },
  sky: {
    headerBg: 'bg-[#0369A1]',
    headerBorder: 'border-[#075985]',
    numColor: 'text-sky-100',
    barFill: 'bg-[#0369A1]',
  },
  amber: {
    headerBg: 'bg-[#B45309]',
    headerBorder: 'border-[#92400E]',
    numColor: 'text-amber-100',
    barFill: 'bg-[#B45309]',
  },
  teal: {
    headerBg: 'bg-[#0F766E]',
    headerBorder: 'border-[#115E59]',
    numColor: 'text-teal-100',
    barFill: 'bg-[#0F766E]',
  },
  rose: {
    headerBg: 'bg-[#BE123C]',
    headerBorder: 'border-[#9F1239]',
    numColor: 'text-rose-100',
    barFill: 'bg-[#BE123C]',
  },
};

export function LearningPathView({
  units,
  language,
  progress,
  onSelectLanguage,
  onStartLesson,
  onRefillHearts,
  onOpenTaxLab,
}: LearningPathViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [biasharaImgFailed, setBiasharaImgFailed] = useState(false);

  const currentLangOption = getLanguageOption(language);
  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const completedCount = Object.keys(progress.completedLessons).length;
  const nextLessonId = getNextRecommendedLessonId(progress, units);
  const overallPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12">
      {/* Hero Welcome Section — full 2-column stretch with single primary CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-10">
        <div className="lg:col-span-7 bg-white border border-[#E5E9E4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#15803D]">
              {currentLangOption.greeting}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141916] leading-[1.12]">
              {t(UI_TEXT.heroHeadline, language)}
            </h1>
            <p className="mt-3 text-[15px] sm:text-base text-[#4A5550] leading-relaxed max-w-xl">
              {t(UI_TEXT.heroSubhead, language)}
            </p>

            {/* Quick 7-language interactive selector bar */}
            <div className="mt-5">
              <div
                role="group"
                aria-label="Quick Kenyan language switcher"
                className="flex flex-wrap items-center gap-1.5"
              >
                {LANGUAGES.map((lang) => {
                  const active = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => onSelectLanguage(lang.code)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
                        active
                          ? 'bg-[#141916] text-white border-[#141916]'
                          : 'bg-[#F3F5F2] text-[#35403A] border-transparent hover:border-[#C7D2C6]'
                      }`}
                    >
                      {lang.nativeName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onStartLesson(nextLessonId)}
              className="btn-tactile inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold text-white bg-[#15803D] hover:bg-[#16A34A] border-b-4 border-[#166534] rounded-xl whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>
                {completedCount > 0
                  ? t(UI_TEXT.continueNextLesson, language)
                  : t(UI_TEXT.startLesson, language)}
              </span>
            </button>
            <span className="text-xs font-medium text-[#4A5550] font-mono-nums">
              {completedCount}/{totalLessons} {t(UI_TEXT.lessonsCompleted, language)} ·{' '}
              {t(UI_TEXT.sevenLanguagesTag, language)}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E5E9E4] bg-[#EDF2EC] min-h-[220px] flex">
          {!heroImgFailed ? (
            <img
              src={ASSETS.heroCommunity}
              alt="Thriving Kenyan town with clinic, school, paved road, matatu, and Mount Kenya funded by public revenue"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-emerald-50 to-amber-50">
              <span className="font-display text-lg font-bold text-[#15803D]">UshuruQuest Kenya</span>
              <span className="text-xs text-[#4A5550] mt-1">Public Services & Citizen Tax Guide</span>
            </div>
          )}
        </div>
      </section>

      {/* Compact Mobile Gamification Strip (hidden on desktop where sticky sidebar shows it) */}
      <div className="lg:hidden mb-6 bg-white border border-[#E5E9E4] rounded-2xl px-4 py-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <span className="inline-flex items-center justify-center gap-1 text-[#B45309] font-mono-nums text-base font-bold">
            <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {progress.xp}
          </span>
          <span className="block text-[11px] text-[#4A5550]">{t(UI_TEXT.xpLabel, language)}</span>
        </div>
        <div>
          <span className="inline-flex items-center justify-center gap-1 text-[#D97706] font-mono-nums text-base font-bold">
            <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {progress.streak}
          </span>
          <span className="block text-[11px] text-[#4A5550]">{t(UI_TEXT.streakLabel, language)}</span>
        </div>
        <div>
          <span className="inline-flex items-center justify-center gap-1 text-[#DC2626] font-mono-nums text-base font-bold">
            <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {progress.hearts}/{progress.maxHearts}
          </span>
          <span className="block text-[11px] text-[#4A5550]">{t(UI_TEXT.heartsLabel, language)}</span>
        </div>
      </div>

      {/* Main Two-Column Learning Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Unit & Lesson Path */}
        <div className="lg:col-span-8 space-y-8">
          {units.map((unit) => {
            const style = UNIT_ACCENT_STYLES[unit.accent];
            const unitCompleted = unit.lessons.filter(
              (l) => Boolean(progress.completedLessons[l.id])
            ).length;

            return (
              <section
                key={unit.id}
                aria-labelledby={`unit-heading-${unit.id}`}
                className="bg-white border border-[#E5E9E4] rounded-2xl overflow-hidden"
              >
                {/* Unit Banner Header */}
                <div
                  className={`${style.headerBg} border-b-4 ${style.headerBorder} px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                >
                  <div>
                    <p className={`text-xs font-semibold ${style.numColor}`}>
                      Unit {unit.number} · {unitCompleted}/{unit.lessons.length} {t(UI_TEXT.completed, language)}
                    </p>
                    <h2
                      id={`unit-heading-${unit.id}`}
                      className="mt-1 font-display text-xl sm:text-2xl font-bold text-white"
                    >
                      {t(unit.title, language)}
                    </h2>
                    <p className="mt-1 text-sm text-white/90 max-w-xl leading-relaxed">
                      {t(unit.description, language)}
                    </p>
                  </div>

                  {unit.id === 'unit-4' && !biasharaImgFailed && unit.illustration && (
                    <div className="w-24 h-20 rounded-xl overflow-hidden border border-white/25 shrink-0 hidden sm:block bg-white/10">
                      <img
                        src={unit.illustration}
                        alt="Kenyan small biashara shopkeeper with eTIMS digital receipt"
                        referrerPolicy="no-referrer"
                        onError={() => setBiasharaImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Winding Interactive Path Nodes */}
                <div className="p-5 sm:p-6">
                  <ol className="relative space-y-4">
                    {unit.lessons.map((lesson, idx) => {
                      const completion = progress.completedLessons[lesson.id];
                      const isDone = Boolean(completion);
                      const isNext = lesson.id === nextLessonId;
                      // Staggered path offset on wider viewports
                      const offsetClass =
                        idx % 3 === 1
                          ? 'sm:ml-8'
                          : idx % 3 === 2
                            ? 'sm:ml-16'
                            : '';

                      return (
                        <li key={lesson.id} className={`relative ${offsetClass}`}>
                          <div
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
                              isNext
                                ? 'bg-emerald-50/50 border-[#15803D]'
                                : isDone
                                  ? 'bg-[#FAFCF9] border-[#D8E2D7]'
                                  : 'bg-white border-[#E5E9E4] hover:border-[#C7D2C6]'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-4 min-w-0">
                              {/* Lesson step badge */}
                              <div
                                aria-hidden="true"
                                className={`w-12 h-12 rounded-2xl border-b-4 flex items-center justify-center shrink-0 font-display font-extrabold text-base ${
                                  isDone
                                    ? 'bg-[#F59E0B] border-[#B45309] text-white'
                                    : isNext
                                      ? 'bg-[#15803D] border-[#166534] text-white'
                                      : 'bg-[#EFF3EE] border-[#D4DDD3] text-[#35403A]'
                                }`}
                              >
                                {isDone ? (
                                  <Check className="w-6 h-6 stroke-[3]" />
                                ) : (
                                  <span>{lesson.orderInUnit}</span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-medium text-[#4A5550]">
                                  {isNext && (
                                    <>
                                      <span className="font-bold text-[#15803D]">
                                        {t(UI_TEXT.nextUp, language)}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  {isDone && (
                                    <>
                                      <span className="font-bold text-[#B45309] inline-flex items-center gap-1">
                                        <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                                        {completion.bestAccuracy}%
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="font-mono-nums">{lesson.estimatedMinutes} min</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-nums">+{lesson.xpReward} XP</span>
                                </div>
                                <h3 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[#141916]">
                                  {t(lesson.title, language)}
                                </h3>
                                <p className="text-sm text-[#4A5550] leading-snug">
                                  {t(lesson.subtitle, language)}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onStartLesson(lesson.id)}
                              aria-label={`${isDone ? t(UI_TEXT.practiceAgain, language) : t(UI_TEXT.startLesson, language)}: ${t(lesson.title, language)}`}
                              className={`btn-tactile px-4 py-2.5 text-sm font-bold rounded-xl border-b-[3px] whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
                                isNext
                                  ? 'bg-[#15803D] hover:bg-[#16A34A] text-white border-[#166534]'
                                  : isDone
                                    ? 'bg-white hover:bg-amber-50 text-[#92400E] border border-[#E5D3B3] border-b-[#D4B483]'
                                    : 'bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141916] border border-[#D4DDD3]'
                              }`}
                            >
                              {isDone
                                ? t(UI_TEXT.practiceAgain, language)
                                : t(UI_TEXT.startLesson, language)}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>
            );
          })}
        </div>

        {/* Right: Sticky Progress Sidebar, Simba Mascot & Kenyan Tax Calendar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Progress Card */}
          <div className="bg-white border border-[#E5E9E4] rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#E5E9E4] bg-[#F9FAF8] shrink-0">
                {!mascotFailed ? (
                  <img
                    src={ASSETS.mascotGuide}
                    alt="Simba the Kenyan tax guide mascot"
                    referrerPolicy="no-referrer"
                    onError={() => setMascotFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display font-bold text-[#15803D]">
                    SQ
                  </div>
                )}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#141916]">
                  {t(UI_TEXT.yourProgress, language)}
                </h2>
                <p className="text-xs text-[#4A5550] mt-0.5">
                  {overallPercent}% · {completedCount}/{totalLessons} {t(UI_TEXT.lessonsCompleted, language)}
                </p>
              </div>
            </div>

            {/* Clean Progress Bar */}
            <div className="mt-4 h-2.5 w-full bg-[#EDF2EC] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#15803D] rounded-full transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.max(0.03, overallPercent / 100)})` }}
              />
            </div>

            {/* XP, Streak, and Hearts */}
            <div className="mt-5 pt-5 border-t border-[#EDF2EC] grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="inline-flex items-center justify-center gap-1 text-[#B45309] font-mono-nums text-xl font-semibold">
                  <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span data-testid="user-xp">{progress.xp}</span>
                </div>
                <p className="text-xs text-[#4A5550] mt-0.5">{t(UI_TEXT.xpLabel, language)}</p>
              </div>

              <div>
                <div className="inline-flex items-center justify-center gap-1 text-[#D97706] font-mono-nums text-xl font-semibold">
                  <Flame className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span data-testid="user-streak">{progress.streak}</span>
                </div>
                <p className="text-xs text-[#4A5550] mt-0.5">{t(UI_TEXT.streakLabel, language)}</p>
              </div>

              <div>
                <div className="inline-flex items-center justify-center gap-1 text-[#DC2626] font-mono-nums text-xl font-semibold">
                  <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span data-testid="user-hearts">{progress.hearts}/{progress.maxHearts}</span>
                </div>
                <p className="text-xs text-[#4A5550] mt-0.5">{t(UI_TEXT.heartsLabel, language)}</p>
              </div>
            </div>

            {progress.hearts < progress.maxHearts && (
              <button
                type="button"
                onClick={onRefillHearts}
                className="btn-tactile mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-[#DC2626] bg-rose-50 hover:bg-rose-100 border border-rose-200 border-b-[3px] rounded-xl"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(UI_TEXT.refillHearts, language)}</span>
              </button>
            )}
          </div>

          {/* Interactive Tax Lab Promo Card */}
          <div className="bg-white border border-[#E5E9E4] rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
                <Calculator className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#141916]">
                  {t(UI_TEXT.tryTaxLabCard, language)}
                </h3>
                <p className="mt-1 text-xs text-[#4A5550] leading-relaxed">
                  {t(UI_TEXT.labSubtitle, language)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenTaxLab}
              className="btn-tactile mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-[#141916] bg-[#F3F5F2] hover:bg-[#E7ECE6] border border-[#D4DDD3] border-b-[3px] rounded-xl whitespace-nowrap"
            >
              <span>{t(UI_TEXT.openTaxLab, language)}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Key KRA Dates Cheat Sheet */}
          <div className="bg-white border border-[#E5E9E4] rounded-2xl p-6">
            <div className="flex items-center gap-2 text-[#141916]">
              <Calendar className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold">
                {t(UI_TEXT.keyDeadlinesTitle, language)}
              </h3>
            </div>
            <dl className="mt-4 divide-y divide-[#EDF2EC] text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono-nums font-semibold text-[#15803D] whitespace-nowrap">9th / mo</dt>
                <dd className="text-[#4A5550] text-right">PAYE & Statutory Remittance</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono-nums font-semibold text-[#B45309] whitespace-nowrap">20th / mo</dt>
                <dd className="text-[#4A5550] text-right">VAT, Turnover Tax & MRI</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono-nums font-semibold text-[#DC2626] whitespace-nowrap">June 30</dt>
                <dd className="text-[#4A5550] text-right">Annual Income & Nil Returns</dd>
              </div>
              <div className="pt-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono-nums font-semibold text-[#141916] whitespace-nowrap">222222</dt>
                <dd className="text-[#4A5550] text-right">Official M-Pesa Paybill (PRN)</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

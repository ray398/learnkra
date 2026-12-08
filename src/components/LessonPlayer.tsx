import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Heart,
  Languages,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { LanguageCode, Lesson, LessonQuestion } from '../types';
import { ASSETS, getLanguageOption, t, UI_TEXT } from '../data/languages';

interface LessonPlayerProps {
  lesson: Lesson;
  language: LanguageCode;
  hearts: number;
  maxHearts: number;
  streak: number;
  onLoseHeart: () => void;
  onRefillHearts: () => void;
  onOpenLanguageModal: () => void;
  onComplete: (result: { earnedXp: number; accuracy: number; perfect: boolean }) => void;
  onExit: () => void;
}

type Stage = 'story' | 'quiz' | 'complete';

export function LessonPlayer({
  lesson,
  language,
  hearts,
  maxHearts,
  streak,
  onLoseHeart,
  onRefillHearts,
  onOpenLanguageModal,
  onComplete,
  onExit,
}: LessonPlayerProps) {
  const [stage, setStage] = useState<Stage>('story');
  const [queue, setQueue] = useState<LessonQuestion[]>(lesson.questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showHelper, setShowHelper] = useState(false);

  // Answer state for MCQ & True/Myth
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);

  // Answer state for Match question
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorRightId, setMatchErrorRightId] = useState<string | null>(null);

  // Feedback & scoring
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [madeMistake, setMadeMistake] = useState(false);
  const [celebrationSaved, setCelebrationSaved] = useState(false);

  const helperLang: LanguageCode = language === 'en' ? 'sw' : 'en';
  const currentLangOption = getLanguageOption(language);
  const currentQuestion: LessonQuestion | undefined = queue[currentIndex];

  // Deterministic shuffled right-hand column for match questions (avoiding identical order)
  const shuffledRightPairs = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'match') return [];
    const pairs = [...currentQuestion.pairs];
    if (pairs.length >= 2) {
      const first = pairs.shift()!;
      pairs.push(first);
    }
    return pairs;
  }, [currentQuestion]);

  const totalSteps = lesson.questions.length + 1; // story + questions
  const completedSteps =
    stage === 'story' ? 0 : stage === 'complete' ? totalSteps : Math.min(currentIndex + 1, totalSteps);
  const progressRatio = Math.max(0.08, completedSteps / totalSteps);

  const resetQuestionInputs = () => {
    setSelectedMcq(null);
    setSelectedBool(null);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setMatchErrorRightId(null);
    setCheckedStatus('idle');
  };

  // Trigger completion callback once when entering complete stage
  useEffect(() => {
    if (stage === 'complete' && !celebrationSaved) {
      const accuracy =
        attemptsCount > 0 ? Math.round((correctAttempts / attemptsCount) * 100) : 100;
      setCelebrationSaved(true);
      onComplete({
        earnedXp: lesson.xpReward,
        accuracy,
        perfect: !madeMistake,
      });
    }
  }, [stage, celebrationSaved, attemptsCount, correctAttempts, lesson.xpReward, madeMistake, onComplete]);

  // Keyboard shortcuts (1-4 for MCQ options, Enter to check/continue)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stage !== 'quiz' || !currentQuestion) return;
      if (checkedStatus === 'idle' && currentQuestion.type === 'mcq') {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          setSelectedMcq(num - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, currentQuestion, checkedStatus]);

  const handleCheckAnswer = () => {
    if (!currentQuestion || checkedStatus !== 'idle') return;

    let isCorrect = false;
    if (currentQuestion.type === 'mcq') {
      if (selectedMcq === null) return;
      isCorrect = selectedMcq === currentQuestion.correctIndex;
    } else if (currentQuestion.type === 'true_myth') {
      if (selectedBool === null) return;
      isCorrect = selectedBool === currentQuestion.isTrue;
    } else if (currentQuestion.type === 'match') {
      if (matchedIds.length < currentQuestion.pairs.length) return;
      isCorrect = true;
    }

    setAttemptsCount((c) => c + 1);
    if (isCorrect) {
      setCorrectAttempts((c) => c + 1);
      setCheckedStatus('correct');
    } else {
      setMadeMistake(true);
      setCheckedStatus('incorrect');
      onLoseHeart();
      // Re-queue missed question at the end of the lesson (at most once)
      setQueue((prev) => {
        const alreadyQueuedAhead = prev
          .slice(currentIndex + 1)
          .some((item) => item.id === currentQuestion.id);
        return alreadyQueuedAhead ? prev : [...prev, currentQuestion];
      });
    }
  };

  const handleContinueAfterFeedback = () => {
    if (currentIndex + 1 >= queue.length) {
      setStage('complete');
    } else {
      setCurrentIndex((i) => i + 1);
      resetQuestionInputs();
    }
  };

  const handleTapRightMatch = (rightPairId: string) => {
    if (!currentQuestion || currentQuestion.type !== 'match' || !selectedLeftId) return;
    if (matchedIds.includes(rightPairId)) return;

    if (selectedLeftId === rightPairId) {
      const nextMatched = [...matchedIds, rightPairId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setMatchErrorRightId(null);
      if (nextMatched.length === currentQuestion.pairs.length) {
        setAttemptsCount((c) => c + 1);
        setCorrectAttempts((c) => c + 1);
        setCheckedStatus('correct');
      }
    } else {
      setMatchErrorRightId(rightPairId);
      setMadeMistake(true);
      setAttemptsCount((c) => c + 1);
      onLoseHeart();
      setTimeout(() => {
        setMatchErrorRightId(null);
        setSelectedLeftId(null);
      }, 450);
    }
  };

  const canCheck =
    currentQuestion?.type === 'mcq'
      ? selectedMcq !== null
      : currentQuestion?.type === 'true_myth'
        ? selectedBool !== null
        : currentQuestion?.type === 'match'
          ? matchedIds.length === currentQuestion.pairs.length
          : false;

  // Out of hearts friendly recovery state
  if (hearts <= 0 && stage === 'quiz') {
    return (
      <div className="min-h-screen bg-[#F9FAF8] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E5E9E4] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 text-[#DC2626] flex items-center justify-center">
            <Heart className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#141916]">
            {t(UI_TEXT.outOfHeartsTitle, language)}
          </h1>
          <p className="mt-2 text-sm text-[#4A5550] leading-relaxed">
            {t(UI_TEXT.outOfHeartsDesc, language)}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onRefillHearts}
              className="btn-tactile w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#15803D] hover:bg-[#16A34A] border-b-4 border-[#166534] rounded-xl"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t(UI_TEXT.refillHearts, language)}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 text-sm font-semibold text-[#4A5550] hover:text-[#141916]"
            >
              {t(UI_TEXT.backToPath, language)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAF8] flex flex-col">
      {/* Focused Lesson Top Progress Header */}
      <header className="sticky top-0 z-20 bg-[#F9FAF8]/95 backdrop-blur-sm border-b border-[#E5E9E4]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit lesson"
            className="p-2 text-[#4A5550] hover:text-[#141916] hover:bg-[#EDF2EC] rounded-xl transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Progress Bar */}
          <div
            role="progressbar"
            aria-valuenow={Math.round(progressRatio * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Lesson progress"
            className="flex-1 h-3 bg-[#E5EAE4] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-[#15803D] rounded-full transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>

          {/* Inline helper & language controls */}
          <button
            type="button"
            onClick={() => setShowHelper((v) => !v)}
            aria-pressed={showHelper}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              showHelper
                ? 'bg-[#141916] text-white border-[#141916]'
                : 'bg-white text-[#35403A] border-[#D4DDD3] hover:border-[#15803D]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {showHelper
                ? t(UI_TEXT.hideHelper, language)
                : t(UI_TEXT.compareEnglish, language)}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLanguageModal}
            aria-label={`Change language, currently ${currentLangOption.nativeName}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#141916] bg-white border border-[#D4DDD3] rounded-lg hover:border-[#15803D] whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
            <span>{currentLangOption.nativeName}</span>
          </button>

          <div
            className="inline-flex items-center gap-1 text-sm font-mono-nums font-bold text-[#DC2626] shrink-0"
            aria-label={`${hearts} hearts remaining`}
          >
            <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>{hearts}</span>
          </div>
        </div>
      </header>

      {/* Main Centered Interactive Stage */}
      <main className="flex-1 flex flex-col justify-center max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Mobile helper button */}
        {stage !== 'complete' && (
          <div className="sm:hidden mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setShowHelper((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#D4DDD3] text-[#35403A]"
            >
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {showHelper
                  ? t(UI_TEXT.hideHelper, language)
                  : t(UI_TEXT.compareEnglish, language)}
              </span>
            </button>
          </div>
        )}

        {/* STAGE 1: PLAYFUL STORY CARD */}
        {stage === 'story' && (
          <div className="bg-white border border-[#E5E9E4] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#E5E9E4] bg-[#F9FAF8] shrink-0">
                <img
                  src={
                    lesson.story.mascotMood === 'celebrate'
                      ? ASSETS.mascotCelebrate
                      : ASSETS.mascotGuide
                  }
                  alt="Simba explaining this Kenyan tax concept"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#15803D]">
                  {t(UI_TEXT.storyStepTag, language)} · {t(lesson.title, language)}
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#141916] leading-tight">
                  {t(lesson.story.headline, language)}
                </h1>
                {showHelper && (
                  <p className="mt-1 text-sm text-[#4A5550] italic">
                    {t(lesson.story.headline, helperLang)}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4 text-[15px] sm:text-base text-[#27302B] leading-relaxed">
              <p>{t(lesson.story.body, language)}</p>
              {showHelper && (
                <p className="text-sm text-[#4A5550] bg-[#F5F7F4] p-3.5 rounded-xl border border-[#E5E9E4]">
                  {t(lesson.story.body, helperLang)}
                </p>
              )}
            </div>

            {/* Real-Life Kenyan Example */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F4F8F4] border border-[#DCE6DC]">
                <p className="text-xs font-bold text-[#15803D]">
                  {t(UI_TEXT.kenyanExampleLabel, language)}
                </p>
                <p className="mt-1.5 text-sm text-[#141916] leading-relaxed">
                  {t(lesson.story.kenyanExample, language)}
                </p>
                {showHelper && (
                  <p className="mt-1.5 text-xs text-[#4A5550]">
                    {t(lesson.story.kenyanExample, helperLang)}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#FFFBF2] border border-[#F2E3C2]">
                <p className="text-xs font-bold text-[#B45309]">
                  {t(UI_TEXT.rememberLabel, language)}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#141916] leading-relaxed">
                  {t(lesson.story.keyTakeaway, language)}
                </p>
                {showHelper && (
                  <p className="mt-1.5 text-xs text-[#4A5550]">
                    {t(lesson.story.keyTakeaway, helperLang)}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setStage('quiz')}
                className="btn-tactile w-full sm:w-auto px-7 py-3.5 text-sm font-bold text-white bg-[#15803D] hover:bg-[#16A34A] border-b-4 border-[#166534] rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
              >
                {t(UI_TEXT.startQuizBtn, language)}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: INTERACTIVE QUIZ QUESTION */}
        {stage === 'quiz' && currentQuestion && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E5E9E4] rounded-2xl p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#4A5550] font-mono-nums">
                {currentIndex + 1} / {queue.length} · {t(lesson.title, language)}
              </p>

              {/* Multiple Choice */}
              {currentQuestion.type === 'mcq' && (
                <>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#141916] leading-snug">
                    {t(currentQuestion.prompt, language)}
                  </h2>
                  {showHelper && (
                    <p className="mt-1.5 text-sm text-[#4A5550] italic">
                      {t(currentQuestion.prompt, helperLang)}
                    </p>
                  )}

                  <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer choices">
                    {currentQuestion.options.map((option, idx) => {
                      const isSelected = selectedMcq === idx;
                      const isCorrectOption = idx === currentQuestion.correctIndex;
                      let stateStyle =
                        'bg-white border-[#DDE3DC] hover:border-[#15803D]/60 text-[#141916]';

                      if (checkedStatus !== 'idle') {
                        if (isCorrectOption) {
                          stateStyle =
                            'bg-emerald-50 border-[#15803D] text-[#14532D]';
                        } else if (isSelected && !isCorrectOption) {
                          stateStyle =
                            'bg-rose-50 border-[#DC2626] text-[#7F1D1D]';
                        } else {
                          stateStyle = 'bg-white border-[#E5E9E4] text-[#6B7670] opacity-70';
                        }
                      } else if (isSelected) {
                        stateStyle =
                          'bg-emerald-50/70 border-[#15803D] text-[#141916]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={checkedStatus !== 'idle'}
                          onClick={() => setSelectedMcq(idx)}
                          aria-pressed={isSelected}
                          className={`btn-tactile w-full text-left p-4 rounded-xl border border-b-[3px] flex items-center gap-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${stateStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg font-mono-nums text-xs font-bold flex items-center justify-center shrink-0 border ${
                              isSelected
                                ? 'bg-[#15803D] text-white border-[#15803D]'
                                : 'bg-[#F3F5F2] text-[#4A5550] border-[#D4DDD3]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="flex-1">
                            <span className="text-[15px] font-semibold block">
                              {t(option, language)}
                            </span>
                            {showHelper && (
                              <span className="text-xs text-[#4A5550] block mt-0.5">
                                {t(option, helperLang)}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* True or Myth */}
              {currentQuestion.type === 'true_myth' && (
                <>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#141916] leading-snug">
                    “{t(currentQuestion.statement, language)}”
                  </h2>
                  {showHelper && (
                    <p className="mt-1.5 text-sm text-[#4A5550] italic">
                      “{t(currentQuestion.statement, helperLang)}”
                    </p>
                  )}

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { value: true, label: t(UI_TEXT.trueOption, language) },
                      { value: false, label: t(UI_TEXT.mythOption, language) },
                    ].map((choice) => {
                      const isSelected = selectedBool === choice.value;
                      const isCorrectChoice = choice.value === currentQuestion.isTrue;
                      let stateStyle =
                        'bg-white border-[#DDE3DC] hover:border-[#15803D]/60 text-[#141916]';

                      if (checkedStatus !== 'idle') {
                        if (isCorrectChoice) {
                          stateStyle = 'bg-emerald-50 border-[#15803D] text-[#14532D]';
                        } else if (isSelected && !isCorrectChoice) {
                          stateStyle = 'bg-rose-50 border-[#DC2626] text-[#7F1D1D]';
                        } else {
                          stateStyle = 'bg-white border-[#E5E9E4] text-[#6B7670] opacity-70';
                        }
                      } else if (isSelected) {
                        stateStyle = 'bg-emerald-50/70 border-[#15803D] text-[#141916]';
                      }

                      return (
                        <button
                          key={String(choice.value)}
                          type="button"
                          disabled={checkedStatus !== 'idle'}
                          onClick={() => setSelectedBool(choice.value)}
                          aria-pressed={isSelected}
                          className={`btn-tactile p-5 rounded-xl border border-b-[4px] text-left font-display font-bold text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${stateStyle}`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Tap-to-Match Pairs */}
              {currentQuestion.type === 'match' && (
                <>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#141916] leading-snug">
                    {t(currentQuestion.prompt, language)}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A5550]">
                    {t(UI_TEXT.matchInstruction, language)}
                  </p>
                  {showHelper && (
                    <p className="mt-1 text-xs text-[#4A5550] italic">
                      {t(currentQuestion.prompt, helperLang)}
                    </p>
                  )}

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Left Column */}
                    <div className="space-y-3">
                      {currentQuestion.pairs.map((pair) => {
                        const isMatched = matchedIds.includes(pair.id);
                        const isSelected = selectedLeftId === pair.id;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            disabled={isMatched || checkedStatus !== 'idle'}
                            onClick={() => setSelectedLeftId(pair.id)}
                            aria-pressed={isSelected}
                            className={`btn-tactile w-full p-4 rounded-xl border border-b-[3px] text-left font-bold text-sm transition-colors ${
                              isMatched
                                ? 'bg-emerald-50 border-[#15803D] text-[#15803D]'
                                : isSelected
                                  ? 'bg-[#141916] border-[#141916] text-white'
                                  : 'bg-white border-[#DDE3DC] hover:border-[#15803D] text-[#141916]'
                            }`}
                          >
                            <span>{t(pair.left, language)}</span>
                            {showHelper && (
                              <span className="block text-xs opacity-75 font-normal mt-0.5">
                                {t(pair.left, helperLang)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Column */}
                    <div className="space-y-3">
                      {shuffledRightPairs.map((pair) => {
                        const isMatched = matchedIds.includes(pair.id);
                        const isWrongFlash = matchErrorRightId === pair.id;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            disabled={isMatched || !selectedLeftId || checkedStatus !== 'idle'}
                            onClick={() => handleTapRightMatch(pair.id)}
                            className={`btn-tactile w-full p-4 rounded-xl border border-b-[3px] text-left text-sm font-medium transition-colors ${
                              isMatched
                                ? 'bg-emerald-50 border-[#15803D] text-[#15803D]'
                                : isWrongFlash
                                  ? 'bg-rose-50 border-[#DC2626] text-[#991B1B]'
                                  : selectedLeftId
                                    ? 'bg-white border-[#15803D]/50 hover:bg-emerald-50/40 text-[#141916]'
                                    : 'bg-[#F7F9F6] border-[#E5E9E4] text-[#4A5550]'
                            }`}
                          >
                            <span>{t(pair.right, language)}</span>
                            {showHelper && (
                              <span className="block text-xs opacity-75 mt-0.5">
                                {t(pair.right, helperLang)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Action / Instant Feedback Bar */}
            {checkedStatus === 'idle' ? (
              currentQuestion.type !== 'match' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={handleCheckAnswer}
                    className={`btn-tactile w-full sm:w-auto px-8 py-3.5 text-sm font-bold rounded-xl border-b-4 transition-colors ${
                      canCheck
                        ? 'bg-[#15803D] hover:bg-[#16A34A] text-white border-[#166534]'
                        : 'bg-[#E5EAE4] text-[#7D8882] border-[#D4DDD3] cursor-not-allowed'
                    }`}
                  >
                    {t(UI_TEXT.checkAnswer, language)}
                  </button>
                </div>
              )
            ) : (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  checkedStatus === 'correct'
                    ? 'bg-emerald-50 border-[#15803D]/40 text-[#14532D]'
                    : 'bg-rose-50 border-[#DC2626]/40 text-[#7F1D1D]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {checkedStatus === 'correct' ? (
                    <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-display font-bold text-base">
                      {checkedStatus === 'correct'
                        ? `${currentLangOption.praise} ${t(UI_TEXT.correctLabel, language)}`
                        : t(UI_TEXT.incorrectLabel, language)}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed opacity-90">
                      {t(currentQuestion.explanation, language)}
                    </p>
                    {showHelper && (
                      <p className="mt-1 text-xs opacity-80">
                        {t(currentQuestion.explanation, helperLang)}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleContinueAfterFeedback}
                  className={`btn-tactile px-7 py-3 text-sm font-bold text-white rounded-xl border-b-4 whitespace-nowrap shrink-0 ${
                    checkedStatus === 'correct'
                      ? 'bg-[#15803D] hover:bg-[#16A34A] border-[#166534]'
                      : 'bg-[#DC2626] hover:bg-[#B91C1C] border-[#991B1B]'
                  }`}
                >
                  {t(UI_TEXT.continueBtn, language)}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: CELEBRATION SUMMARY */}
        {stage === 'complete' && (
          <div className="bg-white border border-[#E5E9E4] rounded-2xl p-8 text-center max-w-xl mx-auto w-full">
            <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden border border-[#E5E9E4] bg-[#F9FAF8]">
              <img
                src={ASSETS.mascotCelebrate}
                alt="Simba celebrating your completed KRA lesson"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-5 text-sm font-bold text-[#15803D] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{currentLangOption.praise}</span>
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#141916]">
              {t(UI_TEXT.lessonCompleteTitle, language)}
            </h1>
            <p className="mt-1 text-sm text-[#4A5550]">{t(lesson.title, language)}</p>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-b border-[#EDF2EC] py-5">
              <div>
                <p className="font-mono-nums text-2xl font-bold text-[#B45309]">
                  +{lesson.xpReward}
                </p>
                <p className="text-xs text-[#4A5550] mt-0.5">{t(UI_TEXT.xpLabel, language)}</p>
              </div>
              <div>
                <p className="font-mono-nums text-2xl font-bold text-[#15803D]">
                  {attemptsCount > 0 ? Math.round((correctAttempts / attemptsCount) * 100) : 100}%
                </p>
                <p className="text-xs text-[#4A5550] mt-0.5">
                  {t(UI_TEXT.accuracyLabel, language)}
                </p>
              </div>
              <div>
                <p className="font-mono-nums text-2xl font-bold text-[#D97706]">
                  {Math.max(1, streak)}
                </p>
                <p className="text-xs text-[#4A5550] mt-0.5">
                  {t(UI_TEXT.streakLabel, language)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onExit}
              className="btn-tactile mt-6 w-full sm:w-auto px-8 py-3.5 text-sm font-bold text-white bg-[#15803D] hover:bg-[#16A34A] border-b-4 border-[#166534] rounded-xl"
            >
              {t(UI_TEXT.backToPath, language)}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

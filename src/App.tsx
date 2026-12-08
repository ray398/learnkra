import { useCallback, useEffect, useState } from 'react';
import type { ActiveTab, LanguageCode, UserProgress } from './types';
import { findLessonById, UNITS } from './data/curriculum';
import {
  createInitialProgress,
  deductHeart,
  loadLanguage,
  loadProgress,
  recordLanguageExplored,
  recordLessonCompletion,
  recordTaxLabUsed,
  refillHearts,
  saveLanguage,
  saveProgress,
} from './utils/progress';
import { TopNav } from './components/TopNav';
import { LanguageModal } from './components/LanguageModal';
import { LearningPathView } from './components/LearningPathView';
import { LessonPlayer } from './components/LessonPlayer';
import { TaxLabView } from './components/TaxLabView';
import { GlossaryView } from './components/GlossaryView';
import { BadgesView } from './components/BadgesView';

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() => loadLanguage());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  const handleSelectLanguage = useCallback((code: LanguageCode) => {
    setLanguage(code);
    setProgress((prev) => recordLanguageExplored(prev, code));
  }, []);

  const handleLoseHeart = useCallback(() => {
    setProgress((prev) => deductHeart(prev));
  }, []);

  const handleRefillHearts = useCallback(() => {
    setProgress((prev) => refillHearts(prev));
  }, []);

  const handleTaxLabUsed = useCallback(() => {
    setProgress((prev) => recordTaxLabUsed(prev));
  }, []);

  const handleLessonComplete = useCallback(
    (result: { earnedXp: number; accuracy: number; perfect: boolean }) => {
      if (!activeLessonId) return;
      setProgress((prev) =>
        recordLessonCompletion(prev, {
          lessonId: activeLessonId,
          ...result,
        })
      );
    },
    [activeLessonId]
  );

  const handleResetProgress = useCallback(() => {
    setProgress(createInitialProgress(language));
  }, [language]);

  const activeLesson = activeLessonId ? findLessonById(activeLessonId) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF8] text-[#141916]">
      {activeLesson ? (
        <LessonPlayer
          key={activeLesson.id}
          lesson={activeLesson}
          language={language}
          hearts={progress.hearts}
          maxHearts={progress.maxHearts}
          streak={progress.streak}
          onLoseHeart={handleLoseHeart}
          onRefillHearts={handleRefillHearts}
          onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
          onComplete={handleLessonComplete}
          onExit={() => setActiveLessonId(null)}
        />
      ) : (
        <>
          <TopNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            language={language}
            onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
          />

          <main className="flex-1">
            {activeTab === 'learn' && (
              <LearningPathView
                units={UNITS}
                language={language}
                progress={progress}
                onSelectLanguage={handleSelectLanguage}
                onStartLesson={(id) => setActiveLessonId(id)}
                onRefillHearts={handleRefillHearts}
                onOpenTaxLab={() => setActiveTab('lab')}
              />
            )}

            {activeTab === 'lab' && (
              <TaxLabView language={language} onUsedTaxLab={handleTaxLabUsed} />
            )}

            {activeTab === 'glossary' && <GlossaryView language={language} />}

            {activeTab === 'badges' && (
              <BadgesView
                language={language}
                progress={progress}
                units={UNITS}
                onResetProgress={handleResetProgress}
              />
            )}
          </main>

          <footer className="hidden md:block border-t border-[#E5E9E4] bg-white/70">
            <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7670]">
              <span>UshuruQuest · Educational KRA & Kenyan Tax Literacy Guide</span>
              <span>
                Official KRA portal: itax.kra.go.ke · Support: 0711 099 999 · USSD: *222#
              </span>
            </div>
          </footer>
        </>
      )}

      <LanguageModal
        isOpen={isLanguageModalOpen}
        selectedLanguage={language}
        onSelectLanguage={handleSelectLanguage}
        onClose={() => setIsLanguageModalOpen(false)}
      />
    </div>
  );
}

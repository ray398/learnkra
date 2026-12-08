import { Award, BookOpen, Calculator, Globe, Map } from 'lucide-react';
import type { ActiveTab, LanguageCode } from '../types';
import { getLanguageOption, t, UI_TEXT } from '../data/languages';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  language: LanguageCode;
  onOpenLanguageModal: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  language,
  onOpenLanguageModal,
}: TopNavProps) {
  const currentLang = getLanguageOption(language);

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Map }> = [
    { id: 'learn', label: t(UI_TEXT.navLearn, language), icon: Map },
    { id: 'lab', label: t(UI_TEXT.navLab, language), icon: Calculator },
    { id: 'glossary', label: t(UI_TEXT.navGlossary, language), icon: BookOpen },
    { id: 'badges', label: t(UI_TEXT.navBadges, language), icon: Award },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#F9FAF8]/95 backdrop-blur-sm border-b border-[#E5E9E4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('learn')}
            className="font-display text-xl font-extrabold tracking-tight text-[#141916] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] rounded"
          >
            UshuruQuest
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] rounded ${
                    isActive
                      ? 'text-[#15803D]'
                      : 'text-[#4A5550] hover:text-[#141916]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#15803D]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenLanguageModal}
              aria-label={`Change language, currently ${currentLang.nativeName}`}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#141916] bg-white border border-[#D4DDD3] border-b-[3px] rounded-xl hover:border-[#15803D] hover:text-[#15803D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              <Globe className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>{currentLang.nativeName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5E9E4] h-14 px-2 grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 h-12 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                isActive ? 'text-[#15803D]' : 'text-[#4A5550]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="truncate max-w-[78px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

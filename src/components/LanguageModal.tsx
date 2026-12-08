import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { LanguageCode } from '../types';
import { LANGUAGES, t, UI_TEXT } from '../data/languages';

interface LanguageModalProps {
  isOpen: boolean;
  selectedLanguage: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onClose: () => void;
}

export function LanguageModal({
  isOpen,
  selectedLanguage,
  onSelectLanguage,
  onClose,
}: LanguageModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141916]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-modal-title"
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E5E9E4] rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5E9E4] flex items-start justify-between gap-4">
          <div>
            <h2
              id="language-modal-title"
              className="font-display text-xl font-bold text-[#141916]"
            >
              {t(UI_TEXT.chooseLanguage, selectedLanguage)}
            </h2>
            <p className="mt-1 text-sm text-[#4A5550] leading-relaxed">
              {t(UI_TEXT.languageModalDesc, selectedLanguage)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language selector"
            className="p-2 text-[#4A5550] hover:text-[#141916] hover:bg-[#F3F5F2] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === selectedLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                aria-pressed={isSelected}
                className={`btn-tactile text-left p-4 rounded-xl border border-b-[3px] transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
                  isSelected
                    ? 'bg-emerald-50/70 border-[#15803D] text-[#141916]'
                    : 'bg-white border-[#DDE3DC] hover:border-[#15803D]/60 text-[#141916]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="font-display text-base font-bold text-[#141916]">
                    {lang.nativeName}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#15803D] text-white shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#4A5550]">
                  <span>{lang.englishName}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{lang.regionHint}</span>
                </div>
                <p className="text-xs font-medium text-[#15803D] leading-snug">
                  “{lang.greeting}”
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

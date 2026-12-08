import { useMemo, useState } from 'react';
import { Languages, Search } from 'lucide-react';
import type { GlossaryTerm, LanguageCode } from '../types';
import { GLOSSARY_TERMS } from '../data/curriculum';
import { t, UI_TEXT } from '../data/languages';

interface GlossaryViewProps {
  language: LanguageCode;
}

type CategoryFilter = 'all' | GlossaryTerm['category'];

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All Terms',
  basics: 'PIN & Basics',
  paye: 'Salary & PAYE',
  everyday: 'VAT & eTIMS',
  business: 'Biashara & Rent',
  compliance: 'Payments & TCC',
};

export function GlossaryView({ language }: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [showHelper, setShowHelper] = useState(false);

  const helperLang: LanguageCode = language === 'en' ? 'sw' : 'en';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const haystack = [
        item.acronym,
        t(item.term, language),
        t(item.term, 'en'),
        t(item.plainMeaning, language),
        t(item.plainMeaning, 'en'),
        t(item.example, language),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category, language]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#141916]">
            {t(UI_TEXT.navGlossary, language)}
          </h1>
          <p className="mt-1.5 text-[15px] text-[#4A5550] max-w-2xl">
            Plain-language Kenyan tax terms without legal jargon — searchable in all 7 languages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHelper((v) => !v)}
          aria-pressed={showHelper}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors self-start whitespace-nowrap ${
            showHelper
              ? 'bg-[#141916] text-white border-[#141916]'
              : 'bg-white text-[#35403A] border-[#D4DDD3] hover:border-[#15803D]'
          }`}
        >
          <Languages className="w-4 h-4" aria-hidden="true" />
          <span>
            {showHelper
              ? t(UI_TEXT.hideHelper, language)
              : t(UI_TEXT.compareEnglish, language)}
          </span>
        </button>
      </div>

      {/* Search & Category Controls */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#6B7670] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="glossary-search" className="sr-only">
            Search Kenyan tax glossary
          </label>
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.searchGlossaryPlaceholder, language)}
            className="w-full pl-11 pr-4 py-3 text-sm bg-white border border-[#D4DDD3] rounded-xl text-[#141916] placeholder:text-[#7D8882] focus:outline-none focus:border-[#15803D]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter glossary by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white text-[#4A5550] border-[#DCE4DB] hover:border-[#15803D]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Glossary Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E5E9E4] rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-bold text-[#141916]">
            No matching KRA terms found
          </p>
          <p className="mt-1 text-sm text-[#4A5550]">
            Try searching for “PIN”, “PAYE”, “VAT”, “eTIMS”, “TOT”, or “222222”.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-[#15803D] bg-emerald-50 rounded-lg"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E5E9E4] rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-xl font-extrabold text-[#15803D]">
                    {item.acronym}
                  </h2>
                  <span className="text-xs font-medium text-[#6B7670]">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-bold text-[#141916]">
                  {t(item.term, language)}
                </p>
                {showHelper && (
                  <p className="text-xs text-[#6B7670] italic mt-0.5">
                    {t(item.term, helperLang)}
                  </p>
                )}

                <p className="mt-3 text-sm text-[#27302B] leading-relaxed">
                  {t(item.plainMeaning, language)}
                </p>
                {showHelper && (
                  <p className="mt-1.5 text-xs text-[#4A5550] bg-[#F5F7F4] p-2.5 rounded-lg">
                    {t(item.plainMeaning, helperLang)}
                  </p>
                )}
              </div>

              <p className="pt-3 border-t border-[#EDF2EC] text-xs font-medium text-[#4A5550]">
                {t(item.example, language)}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateKenyanPayslip,
  calculateRentalIncomeTax,
  calculateTurnoverTax,
  KENYA_PERSONAL_RELIEF,
} from './taxEngine';
import {
  computeUnlockedBadges,
  createInitialProgress,
  deductHeart,
  getNextRecommendedLessonId,
  recordLanguageExplored,
  recordLessonCompletion,
  recordTaxLabUsed,
  refillHearts,
} from './progress';
import { ALL_LESSONS, BADGE_DEFINITIONS, GLOSSARY_TERMS, UNITS } from '../data/curriculum';
import { LANGUAGES, UI_TEXT } from '../data/languages';
import type { LanguageCode, LocalizedText } from '../types';

const ALL_LANG_CODES: LanguageCode[] = ['en', 'sw', 'ki', 'luo', 'guz', 'kln', 'kam'];

function assertAllSevenLanguages(text: LocalizedText, context: string) {
  for (const code of ALL_LANG_CODES) {
    assert.ok(
      typeof text[code] === 'string' && text[code].trim().length > 0,
      `Missing ${code} translation for ${context}`
    );
  }
}

test('PAYE payslip at KSh 24,000 pays KSh 0 PAYE because of Personal Relief', () => {
  const res = calculateKenyanPayslip(24000);
  assert.equal(res.grossMonthly, 24000);
  assert.equal(res.netPaye, 0);
  assert.equal(res.nssf, Math.round(24000 * 0.06));
  assert.equal(res.shif, Math.round(24000 * 0.0275));
  assert.equal(res.housingLevy, Math.round(24000 * 0.015));
  assert.equal(res.netTakeHome, 24000 - res.nssf - res.shif - res.housingLevy);
});

test('PAYE payslip at KSh 50,000 calculates graduated slices & Personal Relief accurately', () => {
  const res = calculateKenyanPayslip(50000);
  assert.equal(res.nssf, 3000);
  assert.equal(res.shif, 1375);
  assert.equal(res.housingLevy, 750);
  assert.equal(res.taxableIncome, 44875);
  assert.equal(res.personalRelief, KENYA_PERSONAL_RELIEF);
  // Band 1: 24,000 * 10% = 2,400
  // Band 2: 8,333 * 25% = 2,083.25
  // Band 3: (44,875 - 32,333 = 12,542) * 30% = 3,762.60
  // Gross PAYE = 8,245.85 -> 8,246; Net PAYE = 8,246 - 2,400 = 5,846
  assert.equal(res.grossPaye, 8246);
  assert.equal(res.netPaye, 5846);
  assert.equal(res.marginalRatePercent, 30);
  assert.equal(res.netTakeHome, 50000 - 3000 - 1375 - 750 - 5846);
});

test('PAYE myth-buster guarantee: higher gross salary ALWAYS yields higher net take-home pay', () => {
  const salaries = [15000, 24000, 25000, 32000, 33000, 45000, 72000, 75000, 120000, 500000, 510000, 850000];
  let prevNet = -1;
  for (const gross of salaries) {
    const res = calculateKenyanPayslip(gross);
    assert.ok(
      res.netTakeHome > prevNet,
      `Expected net pay at ${gross} (${res.netTakeHome}) to exceed previous (${prevNet})`
    );
    prevNet = res.netTakeHome;
  }
});

test('Turnover Tax (TOT) eligibility and 3% rate across thresholds', () => {
  const small = calculateTurnoverTax(50000); // 600k/yr
  assert.equal(small.status, 'below_threshold');
  assert.equal(small.monthlyTotDue, 0);
  assert.equal(small.vatRegistrationRequired, false);

  const eligible = calculateTurnoverTax(200000); // 2.4M/yr
  assert.equal(eligible.status, 'eligible');
  assert.equal(eligible.monthlyTotDue, 6000);
  assert.equal(eligible.vatRegistrationRequired, false);

  const eligibleWithVat = calculateTurnoverTax(500000); // 6M/yr
  assert.equal(eligibleWithVat.status, 'eligible');
  assert.equal(eligibleWithVat.monthlyTotDue, 15000);
  assert.equal(eligibleWithVat.vatRegistrationRequired, true);

  const large = calculateTurnoverTax(3000000); // 36M/yr
  assert.equal(large.status, 'above_threshold');
  assert.equal(large.vatRegistrationRequired, true);
});

test('Rental Income (MRI) calculates 7.5% for eligible residential landlords', () => {
  const small = calculateRentalIncomeTax(15000); // 180k/yr
  assert.equal(small.status, 'below_threshold');
  assert.equal(small.monthlyMriDue, 0);

  const eligible = calculateRentalIncomeTax(40000); // 480k/yr
  assert.equal(eligible.status, 'eligible');
  assert.equal(eligible.monthlyMriDue, 3000);
  assert.equal(eligible.netRentAfterTax, 37000);
});

test('Gamification progress updates XP, streak, hearts, and badges cleanly', () => {
  let state = createInitialProgress('en');
  assert.equal(getNextRecommendedLessonId(state, UNITS), 'u1-l1');

  state = deductHeart(state);
  assert.equal(state.hearts, 4);
  state = refillHearts(state);
  assert.equal(state.hearts, 5);

  state = recordLessonCompletion(state, {
    lessonId: 'u1-l1',
    earnedXp: 25,
    accuracy: 100,
    perfect: true,
  });
  assert.equal(state.xp, 25);
  assert.equal(state.streak, 1);
  assert.equal(getNextRecommendedLessonId(state, UNITS), 'u1-l2');

  state = recordLanguageExplored(state, 'sw');
  state = recordTaxLabUsed(state);

  const badges = computeUnlockedBadges(state, UNITS);
  assert.ok(badges.includes('first_lesson'));
  assert.ok(badges.includes('perfect_quiz'));
  assert.ok(badges.includes('multilingual_citizen'));
  assert.ok(badges.includes('tax_lab_explorer'));
});

test('All 7 Kenyan languages have complete translations across UI, curriculum, glossary, and badges', () => {
  assert.equal(LANGUAGES.length, 7);

  for (const [key, value] of Object.entries(UI_TEXT)) {
    assertAllSevenLanguages(value, `UI_TEXT.${key}`);
  }

  assert.equal(UNITS.length, 5);
  assert.equal(ALL_LESSONS.length, 12);

  for (const unit of UNITS) {
    assertAllSevenLanguages(unit.title, `unit.${unit.id}.title`);
    assertAllSevenLanguages(unit.description, `unit.${unit.id}.description`);
    for (const lesson of unit.lessons) {
      assertAllSevenLanguages(lesson.title, `lesson.${lesson.id}.title`);
      assertAllSevenLanguages(lesson.subtitle, `lesson.${lesson.id}.subtitle`);
      assertAllSevenLanguages(lesson.story.headline, `lesson.${lesson.id}.story.headline`);
      assertAllSevenLanguages(lesson.story.body, `lesson.${lesson.id}.story.body`);
      assertAllSevenLanguages(lesson.story.kenyanExample, `lesson.${lesson.id}.story.example`);
      assertAllSevenLanguages(lesson.story.keyTakeaway, `lesson.${lesson.id}.story.takeaway`);
      for (const q of lesson.questions) {
        assertAllSevenLanguages(q.explanation, `question.${q.id}.explanation`);
        if (q.type === 'mcq') {
          assertAllSevenLanguages(q.prompt, `question.${q.id}.prompt`);
          q.options.forEach((opt, i) => assertAllSevenLanguages(opt, `question.${q.id}.opt.${i}`));
        } else if (q.type === 'true_myth') {
          assertAllSevenLanguages(q.statement, `question.${q.id}.statement`);
        } else if (q.type === 'match') {
          assertAllSevenLanguages(q.prompt, `question.${q.id}.prompt`);
          for (const pair of q.pairs) {
            assertAllSevenLanguages(pair.left, `question.${q.id}.${pair.id}.left`);
            assertAllSevenLanguages(pair.right, `question.${q.id}.${pair.id}.right`);
          }
        }
      }
    }
  }

  for (const term of GLOSSARY_TERMS) {
    assertAllSevenLanguages(term.term, `glossary.${term.id}.term`);
    assertAllSevenLanguages(term.plainMeaning, `glossary.${term.id}.plainMeaning`);
    assertAllSevenLanguages(term.example, `glossary.${term.id}.example`);
  }

  for (const badge of BADGE_DEFINITIONS) {
    assertAllSevenLanguages(badge.title, `badge.${badge.id}.title`);
    assertAllSevenLanguages(badge.description, `badge.${badge.id}.description`);
  }
});

import type { QuestionItem } from '../types';

export const DEMO_QUESTIONS: readonly QuestionItem[] = [
  {
    id: 'q-art-32',
    question: 'ഇന്ത്യൻ ഭരണഘടനയുടെ ആത്മാവും ഹൃദയവും എന്ന് അംബേദ്കർ വിശേഷിപ്പിച്ച വകുപ്പ് ഏതാണ്?',
    options: ['Article 14', 'Article 32', 'Article 19', 'Article 21'],
    correct: 1,
    explanation: 'Article 32 constitutional remedies ആണ് ഭരണഘടനയുടെ ഉറപ്പ് നൽകുന്ന മധ്യഭാഗം.',
  },
  {
    id: 'q-vaikom',
    question: 'വൈക്കം സത്യാഗ്രഹം നടന്ന വർഷം ഏത്?',
    options: ['1924', '1931', '1936', '1921'],
    correct: 0,
    explanation: 'വൈക്കം സത്യാഗ്രഹം 1924 മുതൽ 1925 വരെ പ്രവർത്തിച്ചു.',
  },
  {
    id: 'q-periyar',
    question: 'കേരളത്തിന്റെ പൈതൃക നദി എന്നറിയപ്പെടുന്നത് ഏതാണ്?',
    options: ['പമ്പ', 'ചാലക്കുടി', 'ഭാരതപ്പുഴ', 'പെരിയാർ'],
    correct: 3,
    explanation: 'പെരിയാർ കേരളത്തിന്റെ ഏറ്റവും നീളം കൂടിയ നദികളിൽ ഒന്നായാണ് അറിയപ്പെടുന്നത്.',
  },
];

export const DEMO_SEARCH_ITEMS = [
  { kind: 'QUESTION', title: 'മൗലികാവകാശങ്ങൾ', subtitle: 'Fundamental Rights • Constitution' },
  { kind: 'STUDY NOTE', title: 'Kerala Renaissance', subtitle: 'SCERT capsule and revision table' },
  { kind: 'PYQ PAPER', title: 'LDC 2024', subtitle: '100 questions • official final key' },
] as const;

export const DEMO_ALERTS = [
  { title: 'LDC 2026 • Cat. 542/2026', detail: 'Last date in 2 days', urgent: true },
  { title: 'Secretariat Assistant • Cat. 518/2026', detail: 'Applications opening soon', urgent: false },
  { title: 'SI Police • Cat. 601/2026', detail: 'Applications opening soon', urgent: false },
] as const;

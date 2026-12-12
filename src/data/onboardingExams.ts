import type { TranslationKey } from '../i18n';

export type ExamCategoryCode =
  | 'PSC'
  | 'SSC'
  | 'RRB'
  | 'NEET'
  | 'Banking'
  | 'Defence'
  | 'Teaching'
  | 'Other';

export type ExamLevelCode = '10' | '12' | 'DG';

export type OnboardingCategory = {
  code: ExamCategoryCode;
  tag: string;
  labelKey: TranslationKey;
  mlSubtitle: string;
  totalExams: number;
  color: string;
};

export type OnboardingExam = {
  id: string;
  category: ExamCategoryCode;
  en: string;
  ml: string;
  level: ExamLevelCode;
  stage: string;
  questions: number;
  minutes: number;
  pyqCount: number;
  shortName: string;
};

export const ONBOARDING_CATEGORIES: readonly OnboardingCategory[] = [
  { code: 'PSC', tag: 'PSC', labelKey: 'onboarding.catPsc', mlSubtitle: 'കേരള പി.എസ്.സി, യു.പി.എസ്.സി', totalExams: 42, color: '#17105F' },
  { code: 'SSC', tag: 'SSC', labelKey: 'onboarding.catSsc', mlSubtitle: 'സ്റ്റാഫ് സെലക്ഷൻ കമ്മീഷൻ', totalExams: 12, color: '#0E8A9C' },
  { code: 'RRB', tag: 'RRB', labelKey: 'onboarding.catRrb', mlSubtitle: 'റെയിൽവേ റിക്രൂട്ട്മെന്റ്', totalExams: 9, color: '#9A3412' },
  { code: 'NEET', tag: 'NEET', labelKey: 'onboarding.catNeet', mlSubtitle: 'മെഡിക്കൽ പ്രവേശനം', totalExams: 4, color: '#9F1239' },
  { code: 'Banking', tag: 'BNK', labelKey: 'onboarding.catBanking', mlSubtitle: 'ബാങ്കിംഗ് പരീക്ഷകൾ', totalExams: 8, color: '#854D0E' },
  { code: 'Defence', tag: 'DEF', labelKey: 'onboarding.catDefence', mlSubtitle: 'പ്രതിരോധ പരീക്ഷകൾ', totalExams: 6, color: '#3F6212' },
  { code: 'Teaching', tag: 'TET', labelKey: 'onboarding.catTeaching', mlSubtitle: 'അധ്യാപക യോഗ്യതാ പരീക്ഷകൾ', totalExams: 5, color: '#6D28D9' },
  { code: 'Other', tag: '+', labelKey: 'onboarding.catOther', mlSubtitle: 'മറ്റ് പരീക്ഷകൾ', totalExams: 14, color: '#475569' },
] as const;

export const ONBOARDING_LEVELS: Record<
  ExamLevelCode,
  { label: string; chip: string; color: string }
> = {
  '10': { label: '10th level', chip: '10th level', color: '#109CB0' },
  '12': { label: '+2 level', chip: '+2 level', color: '#C2410C' },
  DG: { label: 'Degree level', chip: 'Degree', color: '#17105F' },
};

export const ONBOARDING_EXAMS: readonly OnboardingExam[] = [
  { id: 'sec-asst', category: 'PSC', en: 'Secretariat Assistant', ml: 'സെക്രട്ടേറിയറ്റ് അസിസ്റ്റന്റ്', level: 'DG', stage: 'Prelims & Main', questions: 100, minutes: 75, pyqCount: 18420, shortName: 'Secretariat Asst.' },
  { id: 'ldc', category: 'PSC', en: 'Lower Division Clerk', ml: 'ലോവർ ഡിവിഷൻ ക്ലർക്ക്', level: '10', stage: 'Prelims & Main', questions: 100, minutes: 75, pyqCount: 22310, shortName: 'LDC' },
  { id: 'lgs', category: 'PSC', en: 'Last Grade Servants', ml: 'ലാസ്റ്റ് ഗ്രേഡ് സെർവന്റ്സ്', level: '10', stage: 'Single stage', questions: 100, minutes: 75, pyqCount: 9870, shortName: 'LGS' },
  { id: 'vfa', category: 'PSC', en: 'Village Field Assistant', ml: 'വില്ലേജ് ഫീൽഡ് അസിസ്റ്റന്റ്', level: '10', stage: 'Single stage', questions: 100, minutes: 75, pyqCount: 6240, shortName: 'VFA' },
  { id: 'si', category: 'PSC', en: 'Sub Inspector of Police', ml: 'സബ് ഇൻസ്പെക്ടർ ഓഫ് പോലീസ്', level: 'DG', stage: 'Prelims & Main', questions: 100, minutes: 90, pyqCount: 7430, shortName: 'SI' },
  { id: 'cpo', category: 'PSC', en: 'Civil Police Officer', ml: 'സിവിൽ പോലീസ് ഓഫീസർ', level: '12', stage: 'Prelims & Main', questions: 100, minutes: 75, pyqCount: 11260, shortName: 'CPO' },
  { id: 'ceo', category: 'PSC', en: 'Civil Excise Officer', ml: 'സിവിൽ എക്സൈസ് ഓഫീസർ', level: '12', stage: 'Single stage', questions: 100, minutes: 75, pyqCount: 5180, shortName: 'CEO' },
  { id: 'cgl', category: 'SSC', en: 'SSC CGL', ml: 'എസ്.എസ്.സി സി.ജി.എൽ', level: 'DG', stage: 'Tier I & II', questions: 100, minutes: 60, pyqCount: 14200, shortName: 'SSC CGL' },
  { id: 'chsl', category: 'SSC', en: 'SSC CHSL', ml: 'എസ്.എസ്.സി സി.എച്ച്.എസ്.എൽ', level: '12', stage: 'Tier I & II', questions: 100, minutes: 60, pyqCount: 9600, shortName: 'SSC CHSL' },
  { id: 'mts', category: 'SSC', en: 'SSC MTS', ml: 'എസ്.എസ്.സി എം.ടി.എസ്', level: '10', stage: 'Single stage', questions: 90, minutes: 90, pyqCount: 6100, shortName: 'SSC MTS' },
  { id: 'ntpc', category: 'RRB', en: 'RRB NTPC', ml: 'ആർ.ആർ.ബി എൻ.ടി.പി.സി', level: 'DG', stage: 'CBT 1 & 2', questions: 100, minutes: 90, pyqCount: 12400, shortName: 'RRB NTPC' },
  { id: 'groupd', category: 'RRB', en: 'RRB Group D', ml: 'ആർ.ആർ.ബി ഗ്രൂപ്പ് ഡി', level: '10', stage: 'Single stage', questions: 100, minutes: 90, pyqCount: 10800, shortName: 'Group D' },
  { id: 'alp', category: 'RRB', en: 'RRB ALP', ml: 'ആർ.ആർ.ബി എ.എൽ.പി', level: '10', stage: 'CBT 1 & 2', questions: 75, minutes: 60, pyqCount: 5300, shortName: 'ALP' },
  { id: 'neet-ug', category: 'NEET', en: 'NEET-UG', ml: 'നീറ്റ് യു.ജി', level: '12', stage: 'Single stage', questions: 180, minutes: 180, pyqCount: 8900, shortName: 'NEET-UG' },
  { id: 'ibps-po', category: 'Banking', en: 'IBPS PO', ml: 'ഐ.ബി.പി.എസ് പി.ഒ', level: 'DG', stage: 'Prelims & Main', questions: 100, minutes: 60, pyqCount: 7700, shortName: 'IBPS PO' },
  { id: 'ibps-clerk', category: 'Banking', en: 'IBPS Clerk', ml: 'ഐ.ബി.പി.എസ് ക്ലർക്ക്', level: 'DG', stage: 'Prelims & Main', questions: 100, minutes: 60, pyqCount: 6900, shortName: 'IBPS Clerk' },
  { id: 'nda', category: 'Defence', en: 'NDA & NA', ml: 'എൻ.ഡി.എ', level: '12', stage: 'Written + SSB', questions: 120, minutes: 150, pyqCount: 4100, shortName: 'NDA' },
  { id: 'agniveer', category: 'Defence', en: 'Agniveer GD', ml: 'അഗ്നിവീർ ജി.ഡി', level: '10', stage: 'CEE', questions: 50, minutes: 60, pyqCount: 2800, shortName: 'Agniveer' },
  { id: 'ktet', category: 'Teaching', en: 'K-TET', ml: 'കെ-ടെറ്റ്', level: 'DG', stage: 'Category I–IV', questions: 150, minutes: 150, pyqCount: 3600, shortName: 'K-TET' },
  { id: 'ctet', category: 'Teaching', en: 'CTET', ml: 'സി-ടെറ്റ്', level: 'DG', stage: 'Paper I & II', questions: 150, minutes: 150, pyqCount: 4200, shortName: 'CTET' },
  { id: 'keam', category: 'Other', en: 'KEAM', ml: 'കീം', level: '12', stage: 'Single stage', questions: 150, minutes: 180, pyqCount: 5200, shortName: 'KEAM' },
  { id: 'cuet', category: 'Other', en: 'CUET-UG', ml: 'സി.യു.ഇ.ടി', level: '12', stage: 'Single stage', questions: 50, minutes: 60, pyqCount: 2400, shortName: 'CUET' },
] as const;

export function countSelectedInCategory(
  category: ExamCategoryCode,
  selectedExamIds: readonly string[],
): number {
  return ONBOARDING_EXAMS.filter(
    (exam) => exam.category === category && selectedExamIds.includes(exam.id),
  ).length;
}

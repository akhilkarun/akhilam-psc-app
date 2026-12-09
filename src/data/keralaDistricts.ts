export type KeralaDistrict = {
  id: string;
  english: string;
  malayalam: string;
};

export const KERALA_DISTRICTS: readonly KeralaDistrict[] = [
  { id: 'tvm', english: 'Thiruvananthapuram', malayalam: 'തിരുവനന്തപുരം' },
  { id: 'klm', english: 'Kollam', malayalam: 'കൊല്ലം' },
  { id: 'pta', english: 'Pathanamthitta', malayalam: 'പത്തനംതിട്ട' },
  { id: 'alp', english: 'Alappuzha', malayalam: 'ആലപ്പുഴ' },
  { id: 'ktm', english: 'Kottayam', malayalam: 'കോട്ടയം' },
  { id: 'idk', english: 'Idukki', malayalam: 'ഇടുക്കി' },
  { id: 'ekm', english: 'Ernakulam', malayalam: 'എറണാകുളം' },
  { id: 'tsr', english: 'Thrissur', malayalam: 'തൃശ്ശൂർ' },
  { id: 'pkd', english: 'Palakkad', malayalam: 'പാലക്കാട്' },
  { id: 'mpm', english: 'Malappuram', malayalam: 'മലപ്പുറം' },
  { id: 'kkd', english: 'Kozhikode', malayalam: 'കോഴിക്കോട്' },
  { id: 'wyd', english: 'Wayanad', malayalam: 'വയനാട്' },
  { id: 'knr', english: 'Kannur', malayalam: 'കണ്ണൂർ' },
  { id: 'ksd', english: 'Kasaragod', malayalam: 'കാസർഗോഡ്' },
] as const;

export const QUALIFICATION_OPTIONS = [
  'SSLC / 10th',
  'Plus Two / Higher Secondary',
  'ITI',
  'Diploma',
  "Bachelor's Degree",
  "Master's Degree",
  'Professional Qualification',
  'Other',
] as const;

export type QualificationOption = (typeof QUALIFICATION_OPTIONS)[number];

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Other',
  'Prefer not to say',
] as const;

export type GenderOption = (typeof GENDER_OPTIONS)[number];

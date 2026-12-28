export const JOB_TYPES = {
  'full-time': { label: 'Full-time', color: '#34d399' },
  'part-time': { label: 'Part-time', color: '#a78bfa' },
  contract: { label: 'Contract', color: '#f87171' },
  internship: { label: 'Internship', color: '#fbbf24' },
};

export const INDUSTRIES = {
  Agriculture: '#4a8a28',
  Construction: '#8f7415',
  'Customer Service': '#2f7ea8',
  Education: '#2f74ad',
  'Energy and Utilities': '#a86c14',
  Engineering: '#3d7689',
  Finance: '#8c741f',
  'Government and Public Administration': '#3a5fa0',
  Healthcare: '#1f7d60',
  Hospitality: '#b04673',
  'Information Technology': '#5366d4',
  'Legal Services': '#7040a8',
  Manufacturing: '#7a6652',
  'Marketing and Advertising': '#9b3dc8',
  'Media and Entertainment': '#a8309e',
  'Real Estate': '#94602c',
  Retail: '#b05c1f',
  Sales: '#c22a49',
  Telecommunications: '#24776a',
  'Transportation and Logistics': '#23808a',
};

export const getIndustryColor = (industry) => INDUSTRIES[industry] ?? '#4b5563';

// Where a salary falls on the coloured bar. The steps are uneven so that ordinary
// salaries spread out instead of bunching up at one end.
const STEPS = [
  { from: 0, color: '#f87171' },
  { from: 30000, color: '#fb923c' },
  { from: 45000, color: '#facc15' },
  { from: 60000, color: '#a3e635' },
  { from: 80000, color: '#4ade80' },
  { from: 110000, color: '#22d3ee' },
  { from: 150000, color: '#a5b4fc' },
  { from: 200000, color: '#d8b4fe' },
];

export const SALARY_GRADIENT = `linear-gradient(to right, ${STEPS.map((step) => step.color).join(', ')})`;

export function getSalaryLevel(salary) {
  const index = STEPS.findLastIndex((step) => salary >= step.from);
  const [step, next] = [STEPS[index], STEPS[index + 1]];
  const progress = next ? (salary - step.from) / (next.from - step.from) : 0;
  return { color: step.color, percent: ((index + progress) / (STEPS.length - 1)) * 100 };
}

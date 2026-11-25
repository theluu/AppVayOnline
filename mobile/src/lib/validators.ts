export const isPhone = (s: string) => /^0\d{9}$/.test(s);
export const passwordRules = (s: string) => ({
  length: s.length >= 8,
  letter: /[A-Za-z]/.test(s),
  digit: /\d/.test(s),
});
export const isStrongPassword = (s: string) => Object.values(passwordRules(s)).every(Boolean);
export const isPin = (s: string) => /^\d{6}$/.test(s);
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const isAccountNumber = (s: string) => /^\d{6,20}$/.test(s);

export type TermUnit = 'month' | 'year';
export const termToMonths = (value: number, unit: TermUnit) => (unit === 'year' ? value * 12 : value);

export const isPhone = (s: string) => /^0\d{9}$/.test(s);
export const isStrongPassword = (s: string) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(s);
export const isPin = (s: string) => /^\d{6}$/.test(s);
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const isAccountNumber = (s: string) => /^\d{6,20}$/.test(s);

export type TermUnit = 'month' | 'year';
export const termToMonths = (value: number, unit: TermUnit) => (unit === 'year' ? value * 12 : value);

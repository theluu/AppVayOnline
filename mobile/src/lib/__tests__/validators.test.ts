import { isAccountNumber, isEmail, isPhone, isPin, isStrongPassword, termToMonths } from '../validators';

it('isPhone', () => {
  expect(isPhone('0912345678')).toBe(true);
  expect(isPhone('912345678')).toBe(false);
  expect(isPhone('09123456789')).toBe(false);
  expect(isPhone('09123a5678')).toBe(false);
});

it('isStrongPassword', () => {
  expect(isStrongPassword('Snf12345')).toBe(true);
  expect(isStrongPassword('abcdefgh')).toBe(false);
  expect(isStrongPassword('12345678')).toBe(false);
  expect(isStrongPassword('abc123')).toBe(false);
});

it('isPin', () => {
  expect(isPin('123456')).toBe(true);
  expect(isPin('12a456')).toBe(false);
  expect(isPin('12345')).toBe(false);
});

it('isEmail', () => {
  expect(isEmail('a@b.vn')).toBe(true);
  expect(isEmail('a@b')).toBe(false);
});

it('isAccountNumber', () => {
  expect(isAccountNumber('0123456789')).toBe(true);
  expect(isAccountNumber('12345')).toBe(false);
});

it('termToMonths', () => {
  expect(termToMonths(6, 'month')).toBe(6);
  expect(termToMonths(6, 'year')).toBe(72);
});

describe('passwordRules', () => {
  it('reports each rule separately and agrees with isStrongPassword', () => {
    const { passwordRules, isStrongPassword } = jest.requireActual('../validators');
    expect(passwordRules('abc')).toEqual({ length: false, letter: true, digit: false });
    expect(passwordRules('12345678')).toEqual({ length: true, letter: false, digit: true });
    for (const p of ['abc', '12345678', 'Snf12345', 'abcdefgh1']) {
      const r = passwordRules(p);
      expect(r.length && r.letter && r.digit).toBe(isStrongPassword(p));
    }
  });
});

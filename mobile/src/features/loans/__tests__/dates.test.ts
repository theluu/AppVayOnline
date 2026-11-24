import { firstPaymentDate } from '../dates';

it('first payment is payment day of next month', () => {
  expect(firstPaymentDate(new Date(2026, 10, 20), 20)).toBe('2026-12-20');
  expect(firstPaymentDate(new Date(2026, 11, 31), 5)).toBe('2027-01-05');
  expect(firstPaymentDate(new Date(2026, 0, 31), 28)).toBe('2026-02-28');
});

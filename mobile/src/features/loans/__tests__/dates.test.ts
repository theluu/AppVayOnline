import { firstPaymentDate } from '../dates';

it('first payment is payment day of next month', () => {
  expect(firstPaymentDate(new Date(2026, 10, 20), 20)).toBe('2026-12-20');
  expect(firstPaymentDate(new Date(2026, 11, 31), 5)).toBe('2027-01-05');
  expect(firstPaymentDate(new Date(2026, 0, 31), 28)).toBe('2026-02-28');
});

describe('dueState', () => {
  const { dueState } = jest.requireActual('../dates');
  const today = new Date(2026, 10, 24); // 24/11/2026 local
  it('is null when the due date is more than 3 days away or missing', () => {
    expect(dueState('2026-11-28', today)).toBeNull();
    expect(dueState(null, today)).toBeNull();
  });
  it('is SOON within 3 days, TODAY on the day, OVERDUE with day count after', () => {
    expect(dueState('2026-11-27', today)).toEqual({ kind: 'SOON', days: 3 });
    expect(dueState('2026-11-24', today)).toEqual({ kind: 'TODAY', days: 0 });
    expect(dueState('2026-11-20', today)).toEqual({ kind: 'OVERDUE', days: 4 });
  });
});

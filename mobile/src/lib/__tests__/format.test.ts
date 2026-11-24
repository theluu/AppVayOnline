import { amountInWordsVi, formatDate, formatVnd } from '../format';

describe('formatVnd', () => {
  it('formats with dot separators and đ suffix', () => {
    expect(formatVnd(20000000)).toBe('20.000.000đ');
    expect(formatVnd(0)).toBe('0đ');
    expect(formatVnd(999)).toBe('999đ');
  });
});

describe('amountInWordsVi', () => {
  it('reads millions', () => {
    expect(amountInWordsVi(20000000)).toBe('Hai mươi triệu đồng');
  });
  it('handles mixed groups with linh/lẻ', () => {
    expect(amountInWordsVi(1505000)).toBe('Một triệu năm trăm linh năm nghìn đồng');
    expect(amountInWordsVi(21000000)).toBe('Hai mươi mốt triệu đồng');
    expect(amountInWordsVi(15000000)).toBe('Mười lăm triệu đồng');
    expect(amountInWordsVi(1000000000)).toBe('Một tỷ đồng');
  });
  it('zero', () => {
    expect(amountInWordsVi(0)).toBe('Không đồng');
  });
});

describe('formatDate', () => {
  it('formats ISO date as dd/mm/yyyy', () => {
    expect(formatDate('2026-12-20')).toBe('20/12/2026');
  });
});

describe('formatDateTime', () => {
  it('renders local "HH:mm - dd/MM/yyyy"', () => {
    const { formatDateTime } = jest.requireActual('../format');
    const d = new Date(2021, 6, 15, 9, 24);
    expect(formatDateTime(d.toISOString())).toBe('09:24 - 15/07/2021');
  });
});

import { fontFor, withFont } from '../typography';

describe('fontFor', () => {
  it.each([
    [undefined, 'Manrope_400Regular'],
    ['normal', 'Manrope_400Regular'],
    ['500', 'Manrope_500Medium'],
    ['600', 'Manrope_600SemiBold'],
    ['bold', 'Manrope_700Bold'],
    ['700', 'Manrope_700Bold'],
    ['800', 'Manrope_800ExtraBold'],
    ['900', 'Manrope_800ExtraBold'],
  ])('%s -> %s', (w, fam) => expect(fontFor(w as never)).toBe(fam));
});

describe('withFont', () => {
  it('maps flattened fontWeight to a family and drops fontWeight', () => {
    expect(withFont([{ fontSize: 16 }, { fontWeight: '600' }])).toEqual({ fontSize: 16, fontFamily: 'Manrope_600SemiBold' });
  });
  it('keeps an explicit fontFamily', () => {
    expect(withFont({ fontFamily: 'Courier', fontWeight: '700' })).toEqual({ fontFamily: 'Courier', fontWeight: '700' });
  });
});

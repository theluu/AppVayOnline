import { generateTotp } from '../totp';

// RFC 6238 Appendix B, SHA1, secret "12345678901234567890" (base32 below), 6 digits (pyotp default)
const SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

it('matches RFC 6238 vectors', () => {
  expect(generateTotp(SECRET, 59_000)).toBe('287082');
  expect(generateTotp(SECRET, 1111111109_000)).toBe('081804');
  expect(generateTotp(SECRET, 1234567890_000)).toBe('005924');
});

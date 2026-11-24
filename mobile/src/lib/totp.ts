import { Secret, TOTP } from 'otpauth';

import { KEYS, secure } from './storage';

/** TOTP khớp pyotp mặc định ở backend: SHA1, 6 chữ số, chu kỳ 30s. */
export function generateTotp(secretBase32: string, timestampMs: number = Date.now()): string {
  const totp = new TOTP({ secret: Secret.fromBase32(secretBase32), algorithm: 'SHA1', digits: 6, period: 30 });
  return totp.generate({ timestamp: timestampMs });
}

export async function currentSmartOtp(): Promise<string | null> {
  const s = await secure.get(KEYS.smartOtpSecret);
  return s ? generateTotp(s) : null;
}

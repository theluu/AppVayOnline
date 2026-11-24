import { isPin } from '@/lib/validators';

/** Lỗi (i18n key) khi tạo/đổi PIN: PIN mới phải đủ 6 số và khớp ô nhập lại. */
export function pinStepError(newPin: string, confirm: string): string | null {
  if (!isPin(newPin)) return 'profile.pinInvalid';
  if (newPin !== confirm) return 'profile.pinMismatch';
  return null;
}

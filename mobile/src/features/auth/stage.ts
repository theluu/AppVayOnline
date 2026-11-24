import type { Profile } from '@/stores/auth';

export type Stage = 'auth' | 'kyc' | 'app';

export function resolveStage(s: { accessToken: string | null; user: Pick<Profile, 'status'> | null }): Stage {
  if (!s.accessToken || !s.user) return 'auth';
  if (s.user.status === 'PENDING_KYC') return 'kyc';
  return 'app';
}

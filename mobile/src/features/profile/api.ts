import { useQuery } from '@tanstack/react-query';

import { loadMe } from '@/features/auth/api';
import { api } from '@/lib/api';
import { getDeviceId, KEYS, secure } from '@/lib/storage';
import { type Profile, useAuth } from '@/stores/auth';

export type Contact = { hotline: string; email: string; address: string; website: string; working_hours: string };

export const useContact = () =>
  useQuery({ queryKey: ['contact'], queryFn: () => api.get<Contact>('/meta/contact').then((r) => r.data), staleTime: 86400_000 });

export const profileApi = {
  patch: async (p: { email?: string; address?: string; language?: 'vi' | 'en' }) => {
    const r = await api.patch<Profile>('/me', p);
    await useAuth.getState().setUser(r.data);
    return r.data;
  },
  changePassword: (old_password: string, new_password: string) => api.post('/me/password', { old_password, new_password }),
  createPin: async (pin: string) => {
    await api.post('/me/pin', { pin });
    await loadMe();
  },
  changePin: (old_pin: string, new_pin: string) => api.put('/me/pin', { old_pin, new_pin }),
  forgotPin: () => api.post<{ challenge_id: string }>('/me/pin/forgot').then((r) => r.data.challenge_id),
  resetPin: async (verified_token: string, new_pin: string) => {
    await api.post('/me/pin/reset', { verified_token, new_pin });
    // backend huỷ Smart OTP khi reset PIN
    await secure.del(KEYS.smartOtpSecret);
  },
  setBiometric: async (enabled: boolean) => {
    await api.put(`/me/devices/${await getDeviceId()}`, { biometric_enabled: enabled });
  },
  activateSmartOtp: async (pin: string) => {
    const r = await api.post<{ secret: string }>('/me/smart-otp/activate', { device_id: await getDeviceId(), pin });
    await secure.set(KEYS.smartOtpSecret, r.data.secret);
  },
  deactivateSmartOtp: async (pin: string) => {
    await api.post('/me/smart-otp/deactivate', { pin });
    await secure.del(KEYS.smartOtpSecret);
  },
};

import { Platform } from 'react-native';

import i18n from '@/i18n';
import { api, isSessionExpired, refreshTokens } from '@/lib/api';
import { getDeviceId, KEYS, secure } from '@/lib/storage';
import { type Profile, type Tokens, useAuth } from '@/stores/auth';

type Challenge = { challenge_id: string };

export const authApi = {
  signupStart: (phone: string, email: string) =>
    api.post<Challenge>('/auth/signup/start', { phone, email: email || null }).then((r) => r.data),
  verifyOtp: (challenge_id: string, code: string) =>
    api.post<{ verified_token: string }>('/auth/otp/verify', { challenge_id, code }).then((r) => r.data.verified_token),
  signupComplete: async (verified_token: string, password: string) =>
    api
      .post<Tokens>('/auth/signup/complete', { verified_token, password, device_id: await getDeviceId() })
      .then((r) => r.data),
  login: async (phone: string, password: string) =>
    api.post<Tokens>('/auth/login', { phone, password, device_id: await getDeviceId() }).then((r) => r.data),
  forgotPassword: (phone: string) => api.post<Challenge>('/auth/password/forgot', { phone }).then((r) => r.data),
  resetPassword: (verified_token: string, new_password: string) =>
    api.post('/auth/password/reset', { verified_token, new_password }),
  logout: (refresh_token: string) => api.post('/auth/logout', { refresh_token }),
};

export async function loadMe(): Promise<Profile> {
  const r = await api.get<Profile>('/me');
  await useAuth.getState().setUser(r.data);
  if (i18n.language !== r.data.language) await i18n.changeLanguage(r.data.language);
  return r.data;
}

async function registerDevice() {
  try {
    await api.put(`/me/devices/${await getDeviceId()}`, { platform: Platform.OS });
  } catch {
    // không chặn đăng nhập nếu đăng ký thiết bị lỗi
  }
}

export async function signIn(tokens: Tokens): Promise<Profile> {
  const previousPhone = useAuth.getState().rememberedPhone;
  await useAuth.getState().setTokens(tokens);
  const me = await loadMe();
  if (previousPhone && previousPhone !== me.phone) {
    // Người khác đăng nhập trên máy này: không kế thừa sinh trắc học / Smart OTP của người trước.
    await Promise.all([secure.del(KEYS.biometricRefresh), secure.del(KEYS.smartOtpSecret)]);
  }
  registerDevice();
  return me;
}

export async function bootstrapSession(): Promise<void> {
  const s = useAuth.getState();
  await s.hydrate();
  const rt = useAuth.getState().refreshToken;
  if (!rt) return;
  try {
    await refreshTokens(rt);
    await loadMe();
  } catch (e) {
    // Mở app khi offline/server lỗi: giữ refresh token, chỉ đăng xuất khi phiên hết hạn.
    if (isSessionExpired(e)) await useAuth.getState().logout();
  }
}

export async function signInWithBiometricToken(): Promise<Profile> {
  const rt = await secure.get(KEYS.biometricRefresh);
  if (!rt) throw new Error('no biometric token');
  await refreshTokens(rt);
  return loadMe();
}

export async function signOut(): Promise<void> {
  const { refreshToken, logout } = useAuth.getState();
  const biometric = await secure.get(KEYS.biometricRefresh);
  // Khi bật sinh trắc học, giữ phiên phía server để lần sau mở khoá bằng vân tay/Face ID.
  if (refreshToken && !biometric) {
    try {
      await authApi.logout(refreshToken);
    } catch {
      // bỏ qua lỗi mạng khi đăng xuất
    }
  }
  await logout();
}

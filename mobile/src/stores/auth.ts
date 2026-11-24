import { create } from 'zustand';

import { KEYS, secure } from '@/lib/storage';

export type Profile = {
  id: string;
  phone: string;
  email: string | null;
  status: 'PENDING_KYC' | 'ACTIVE' | 'LOCKED';
  customer_code: string;
  language: 'vi' | 'en';
  has_pin: boolean;
  full_name: string | null;
  dob: string | null;
  gender: string | null;
  id_number: string | null;
  id_issue_date: string | null;
  id_issue_place: string | null;
  hometown: string | null;
  address: string | null;
};

export type Tokens = { access_token: string; refresh_token: string };

type AuthState = {
  hydrated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: Profile | null;
  rememberedPhone: string | null;
  rememberedName: string | null;
  setTokens: (t: Tokens) => Promise<void>;
  setUser: (u: Profile) => Promise<void>;
  logout: () => Promise<void>;
  forgetDevice: () => Promise<void>;
  hydrate: () => Promise<void>;
};

export const useAuth = create<AuthState>((set, get) => ({
  hydrated: false,
  accessToken: null,
  refreshToken: null,
  user: null,
  rememberedPhone: null,
  rememberedName: null,

  setTokens: async (t) => {
    set({ accessToken: t.access_token, refreshToken: t.refresh_token });
    await secure.set(KEYS.refreshToken, t.refresh_token);
    // Nếu đã bật sinh trắc học, cập nhật bản refresh token dùng cho đăng nhập bằng vân tay/Face ID.
    if (await secure.get(KEYS.biometricRefresh)) await secure.set(KEYS.biometricRefresh, t.refresh_token);
  },

  setUser: async (u) => {
    set({ user: u, rememberedPhone: u.phone, rememberedName: u.full_name });
    await secure.set(KEYS.rememberedPhone, u.phone);
    if (u.full_name) await secure.set(KEYS.rememberedName, u.full_name);
  },

  logout: async () => {
    set({ accessToken: null, refreshToken: null, user: null });
    await secure.del(KEYS.refreshToken);
  },

  forgetDevice: async () => {
    await get().logout();
    set({ rememberedPhone: null, rememberedName: null });
    await Promise.all([
      secure.del(KEYS.rememberedPhone),
      secure.del(KEYS.rememberedName),
      secure.del(KEYS.biometricRefresh),
      secure.del(KEYS.smartOtpSecret),
    ]);
  },

  hydrate: async () => {
    const [refreshToken, rememberedPhone, rememberedName] = await Promise.all([
      secure.get(KEYS.refreshToken),
      secure.get(KEYS.rememberedPhone),
      secure.get(KEYS.rememberedName),
    ]);
    set({ refreshToken, rememberedPhone, rememberedName, hydrated: true });
  },
}));

// Web-only preview shim (Metro picks .web.ts on web). Native builds use storage.ts + SecureStore.

export const KEYS = {
  refreshToken: 'refresh_token',
  rememberedPhone: 'remembered_phone',
  rememberedName: 'remembered_name',
  biometricRefresh: 'bio_refresh',
  smartOtpSecret: 'smart_otp_secret',
  deviceId: 'device_id',
  language: 'language',
} as const;

export const secure = {
  get: (k: string) => Promise.resolve(localStorage.getItem(k)),
  set: (k: string, v: string) => Promise.resolve(localStorage.setItem(k, v)),
  del: (k: string) => Promise.resolve(localStorage.removeItem(k)),
};

export async function getDeviceId(): Promise<string> {
  let id = await secure.get(KEYS.deviceId);
  if (!id) {
    id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await secure.set(KEYS.deviceId, id);
  }
  return id;
}

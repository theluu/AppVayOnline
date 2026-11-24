import * as SecureStore from 'expo-secure-store';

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
  get: (k: string) => SecureStore.getItemAsync(k),
  set: (k: string, v: string) => SecureStore.setItemAsync(k, v),
  del: (k: string) => SecureStore.deleteItemAsync(k),
};

export async function getDeviceId(): Promise<string> {
  let id = await secure.get(KEYS.deviceId);
  if (!id) {
    id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await secure.set(KEYS.deviceId, id);
  }
  return id;
}

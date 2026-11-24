import type { InternalAxiosRequestConfig } from 'axios';

const store: Record<string, string> = {};
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => store[k] ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => {
    store[k] = v;
  }),
  deleteItemAsync: jest.fn(async (k: string) => {
    delete store[k];
  }),
}));

import { contractApi } from '@/features/contracts/api';
import { api } from '@/lib/api';
import { KEYS } from '@/lib/storage';
import { useAuth } from '@/stores/auth';

import { bootstrapSession, signIn } from '../api';

const ok = (config: InternalAxiosRequestConfig, data: unknown) =>
  Promise.resolve({ status: 200, data, config, headers: {}, statusText: 'OK' });
const profile = (phone: string) => ({ id: phone, phone, full_name: phone, language: 'vi', status: 'ACTIVE', has_pin: true });

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  useAuth.setState({ accessToken: null, refreshToken: null, user: null, rememberedPhone: null });
});

it('bootstrap keeps the stored refresh token when offline', async () => {
  store[KEYS.refreshToken] = 'rt-1';
  api.defaults.adapter = (config) => {
    const err: any = new Error('Network Error');
    err.isAxiosError = true;
    err.config = config;
    return Promise.reject(err);
  };
  await bootstrapSession();
  expect(store[KEYS.refreshToken]).toBe('rt-1');
  expect(useAuth.getState().refreshToken).toBe('rt-1');
});

it('a different user signing in on the device does not inherit biometric login or smart otp', async () => {
  store[KEYS.rememberedPhone] = '0900000001';
  store[KEYS.biometricRefresh] = 'rt-of-user-a';
  store[KEYS.smartOtpSecret] = 'SECRET-A';
  await useAuth.getState().hydrate();
  api.defaults.adapter = (config) => ok(config, config.url === '/me' ? profile('0900000002') : {});
  await signIn({ access_token: 'at-b', refresh_token: 'rt-b' });
  expect(store[KEYS.biometricRefresh]).toBeUndefined();
  expect(store[KEYS.smartOtpSecret]).toBeUndefined();
});

it('the same user signing in again keeps biometric login with the new token', async () => {
  store[KEYS.rememberedPhone] = '0900000001';
  store[KEYS.biometricRefresh] = 'rt-old';
  await useAuth.getState().hydrate();
  api.defaults.adapter = (config) => ok(config, config.url === '/me' ? profile('0900000001') : {});
  await signIn({ access_token: 'at', refresh_token: 'rt-new' });
  expect(store[KEYS.biometricRefresh]).toBe('rt-new');
});

it('sign/start sends device_id only when this device holds the smart otp secret', async () => {
  const bodies: any[] = [];
  api.defaults.adapter = (config) => {
    bodies.push(JSON.parse(config.data));
    return ok(config, { method: 'SMS', challenge_id: 'c' });
  };
  await contractApi.signStart('k1', 'sig', 'face');
  store[KEYS.smartOtpSecret] = 'S';
  await contractApi.signStart('k1', 'sig', 'face');
  expect(bodies[0].device_id).toBeUndefined();
  expect(typeof bodies[1].device_id).toBe('string');
});

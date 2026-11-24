import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';

jest.mock('expo-secure-store', () => {
  const store: Record<string, string> = {};
  return {
    getItemAsync: jest.fn(async (k: string) => store[k] ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => {
      store[k] = v;
    }),
    deleteItemAsync: jest.fn(async (k: string) => {
      delete store[k];
    }),
  };
});

import { api, ApiError } from '../api';
import { useAuth } from '../../stores/auth';

function respond(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  if (status >= 400) {
    const err: any = new Error(`status ${status}`);
    err.isAxiosError = true;
    err.config = config;
    err.response = { status, data, config, headers: {}, statusText: '' };
    return Promise.reject(err);
  }
  return Promise.resolve({ status, data, config, headers: {}, statusText: 'OK' });
}

beforeEach(() => {
  useAuth.setState({ accessToken: 'old-access', refreshToken: 'old-refresh' });
});

it('refreshes once on 401 then retries with new token', async () => {
  const seen: string[] = [];
  const adapter: AxiosAdapter = (config) => {
    seen.push(`${config.url} ${config.headers?.Authorization ?? ''}`);
    if (config.url === '/auth/refresh') {
      return respond(config, 200, { access_token: 'new-access', refresh_token: 'new-refresh' });
    }
    if (config.headers?.Authorization === 'Bearer old-access') {
      return respond(config, 401, { error: { code: 'UNAUTHORIZED', message: 'x' } });
    }
    return respond(config, 200, { ok: true });
  };
  api.defaults.adapter = adapter;
  const r = await api.get('/me');
  expect(r.data).toEqual({ ok: true });
  expect(seen).toEqual(['/me Bearer old-access', '/auth/refresh ', '/me Bearer new-access']);
  expect(useAuth.getState().refreshToken).toBe('new-refresh');
});

it('logs out when refresh fails', async () => {
  const logout = jest.fn();
  useAuth.setState({ logout });
  api.defaults.adapter = (config) =>
    respond(config, 401, { error: { code: 'UNAUTHORIZED', message: 'Hết phiên' } });
  await expect(api.get('/me')).rejects.toBeInstanceOf(ApiError);
  expect(logout).toHaveBeenCalledTimes(1);
});

it('maps backend error body to ApiError', async () => {
  api.defaults.adapter = (config) =>
    respond(config, 409, { error: { code: 'PHONE_EXISTS', message: 'Số điện thoại đã được đăng ký' } });
  await expect(api.post('/auth/signup/start', {})).rejects.toMatchObject({
    code: 'PHONE_EXISTS',
    message: 'Số điện thoại đã được đăng ký',
  });
});

it('keeps the session when refresh fails for a non-auth reason (offline / 5xx)', async () => {
  const logout = jest.fn();
  useAuth.setState({ logout });
  api.defaults.adapter = (config) => {
    if (config.url === '/auth/refresh') {
      const err: any = new Error('Network Error');
      err.isAxiosError = true;
      err.config = config;
      return Promise.reject(err);
    }
    return respond(config, 401, { error: { code: 'UNAUTHORIZED', message: 'x' } });
  };
  await expect(api.get('/me')).rejects.toBeInstanceOf(ApiError);
  expect(logout).not.toHaveBeenCalled();
});

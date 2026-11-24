import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { useAuth, type Tokens } from '@/stores/auth';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Cfg = InternalAxiosRequestConfig & { _retried?: boolean; _skipAuth?: boolean };

export const api = axios.create({ baseURL: API_URL, timeout: 20000 });

api.interceptors.request.use((config: Cfg) => {
  const token = useAuth.getState().accessToken;
  if (token && !config._skipAuth) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string> | null = null;

export async function refreshTokens(refreshToken: string): Promise<Tokens> {
  const r = await api.post<Tokens>('/auth/refresh', { refresh_token: refreshToken }, {
    _skipAuth: true,
  } as any);
  await useAuth.getState().setTokens(r.data);
  return r.data;
}

function doRefresh(): Promise<string> {
  if (!refreshing) {
    const rt = useAuth.getState().refreshToken;
    refreshing = (rt ? refreshTokens(rt).then((t) => t.access_token) : Promise.reject(new Error('no refresh')))
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

/** Refresh thất bại vì phiên hết hạn/thu hồi (401) hoặc không còn refresh token. */
export function isSessionExpired(e: unknown): boolean {
  if (e instanceof ApiError) return e.status === 401;
  return e instanceof Error && e.message === 'no refresh';
}

function toApiError(e: AxiosError<any>): ApiError {
  const body = e.response?.data?.error;
  if (body?.code) return new ApiError(body.code, body.message, e.response?.status);
  if (!e.response) return new ApiError('NETWORK_ERROR', 'Không thể kết nối máy chủ. Vui lòng thử lại.');
  return new ApiError('UNKNOWN', 'Đã có lỗi xảy ra. Vui lòng thử lại.', e.response.status);
}

api.interceptors.response.use(
  (r) => r,
  async (e: AxiosError<any>) => {
    const config = e.config as Cfg | undefined;
    if (e.response?.status === 401 && config && !config._retried && !config._skipAuth) {
      config._retried = true;
      try {
        const access = await doRefresh();
        config.headers.Authorization = `Bearer ${access}`;
        return api.request(config);
      } catch (re) {
        // Chỉ đăng xuất khi phiên thật sự hết hạn; mất mạng / lỗi 5xx thì giữ phiên để thử lại sau.
        if (isSessionExpired(re)) await useAuth.getState().logout();
        throw toApiError(e);
      }
    }
    throw toApiError(e);
  },
);

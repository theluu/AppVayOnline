import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Notification } from '@/features/loans/types';
import { api } from '@/lib/api';

const get = <T,>(url: string) => api.get<T>(url).then((r) => r.data);

export type NotificationPage = { items: Notification[]; page: number; has_more: boolean };
export const useNotifications = () =>
  useQuery({ queryKey: ['notifications'], queryFn: () => get<NotificationPage>('/notifications?page=1') });
export const useUnreadCount = () =>
  useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => get<{ count: number }>('/notifications/unread-count').then((r) => r.count),
    refetchInterval: 60_000,
  });

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) => api.post(id ? `/notifications/${id}/read` : '/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

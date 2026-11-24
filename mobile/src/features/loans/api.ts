import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import { filePart, type Photo } from '@/lib/camera';

import type {
  Bank, Contract, LoanDetail, LoanSummary, Notification, PaymentInfo, Product, Quote, Installment,
} from './types';

export type QuoteInput = { product_id: string; amount: number; term_months: number; payment_day: number };
export type ApplicationInput = QuoteInput & {
  bank_id: string; account_number: string; attachment_keys: string[]; staff_code?: string | null;
};

const get = <T,>(url: string) => api.get<T>(url).then((r) => r.data);

export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: () => get<Product[]>('/loan-products'), staleTime: 3600_000 });
export const useBanks = () => useQuery({ queryKey: ['banks'], queryFn: () => get<Bank[]>('/banks'), staleTime: 3600_000 });

export const fetchQuote = (q: QuoteInput) => api.post<Quote>('/loan-quote', q).then((r) => r.data);

export async function uploadFile(p: Photo): Promise<string> {
  const form = new FormData();
  form.append('file', filePart(p, 'attachment.jpg'));
  const r = await api.post<{ key: string }>('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 });
  return r.data.key;
}

export const applyLoan = (a: ApplicationInput) => api.post<Contract>('/loan-applications', a).then((r) => r.data);

// Loans tracking
export const useLoans = () => useQuery({ queryKey: ['loans'], queryFn: () => get<LoanSummary[]>('/loans') });
export const useLoan = (id: string) => useQuery({ queryKey: ['loan', id], queryFn: () => get<LoanDetail>(`/loans/${id}`) });
export const useSchedule = (id: string) =>
  useQuery({ queryKey: ['loan', id, 'schedule'], queryFn: () => get<Installment[]>(`/loans/${id}/schedule`) });
export const usePaymentInfo = (id: string) =>
  useQuery({ queryKey: ['loan', id, 'payment'], queryFn: () => get<PaymentInfo>(`/loans/${id}/payment-info`) });

// Notifications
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

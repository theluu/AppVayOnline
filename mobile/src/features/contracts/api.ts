import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import { getDeviceId, KEYS, secure } from '@/lib/storage';
import type { Contract, ContractDetail } from '@/features/loans/types';

const get = <T,>(url: string) => api.get<T>(url).then((r) => r.data);

export type ContractList = { items: Contract[]; counts: Record<string, number> };
export const useContracts = (status?: string) =>
  useQuery({
    queryKey: ['contracts', status ?? 'ALL'],
    queryFn: () => get<ContractList>(status ? `/contracts?status=${status}` : '/contracts'),
  });
export const useContract = (id: string) =>
  useQuery({ queryKey: ['contract', id], queryFn: () => get<ContractDetail>(`/contracts/${id}`) });

export const contractApi = {
  signStart: async (id: string, signature_png_b64: string, face_png_b64: string) => {
    // Chỉ xin Smart OTP khi chính thiết bị này giữ secret; ngược lại server gửi SMS OTP.
    const device_id = (await secure.get(KEYS.smartOtpSecret)) ? await getDeviceId() : undefined;
    const r = await api.post<{ method: 'SMS' | 'SMART_OTP'; challenge_id: string | null }>(
      `/contracts/${id}/sign/start`,
      { signature_png_b64, face_png_b64, device_id },
    );
    return r.data;
  },
  signConfirm: (id: string, otp: string, challenge_id: string | null) =>
    api.post<ContractDetail>(`/contracts/${id}/sign/confirm`, { otp, challenge_id }).then((r) => r.data),
  cancel: (id: string) => api.post<ContractDetail>(`/contracts/${id}/cancel`).then((r) => r.data),
  document: (id: string) => api.get<string>(`/contracts/${id}/document`, { responseType: 'text' }).then((r) => r.data),
};


export function useCancelContract(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => contractApi.cancel(id),
    onSuccess: (c) => {
      qc.setQueryData(['contract', id], c);
      qc.invalidateQueries({ queryKey: ['contracts'] });
    },
  });
}

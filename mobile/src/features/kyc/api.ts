import { api } from '@/lib/api';
import { filePart, type Photo } from '@/lib/camera';
import type { Profile } from '@/stores/auth';

import type { Extracted } from './store';

export const kycApi = {
  submit: (front: Photo, back: Photo, selfie: Photo) => {
    const form = new FormData();
    form.append('front', filePart(front, 'front.jpg'));
    form.append('back', filePart(back, 'back.jpg'));
    form.append('selfie', filePart(selfie, 'selfie.jpg'));
    return api
      .post<{ id: string; status: string; extracted: Extracted }>('/kyc', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      .then((r) => r.data);
  },
  confirm: (id: string, data: Extracted) => api.post<Profile>(`/kyc/${id}/confirm`, data).then((r) => r.data),
};

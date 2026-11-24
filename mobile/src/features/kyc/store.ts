import { create } from 'zustand';

import type { Photo } from '@/lib/camera';

export type Extracted = {
  full_name: string; dob: string; gender: string; id_number: string; issue_date: string;
  issue_place: string; hometown: string; address: string;
};

type KycState = {
  selfie: Photo | null;
  front: Photo | null;
  back: Photo | null;
  kycId: string | null;
  extracted: Extracted | null;
  set: (p: Partial<Omit<KycState, 'set' | 'reset'>>) => void;
  reset: () => void;
};

export const useKyc = create<KycState>((set) => ({
  selfie: null, front: null, back: null, kycId: null, extracted: null,
  set: (p) => set(p),
  reset: () => set({ selfie: null, front: null, back: null, kycId: null, extracted: null }),
}));

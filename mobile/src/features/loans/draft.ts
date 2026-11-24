import { create } from 'zustand';

import type { Photo } from '@/lib/camera';

type Draft = {
  productId: string | null;
  amount: number;
  termValue: number;
  termUnit: 'month' | 'year';
  paymentDay: number;
  staffCode: string;
  bankId: string | null;
  accountNumber: string;
  attachments: Photo[];
  set: (p: Partial<Omit<Draft, 'set' | 'reset'>>) => void;
  reset: () => void;
};

const initial = {
  productId: null, amount: 20_000_000, termValue: 6, termUnit: 'month' as const, paymentDay: new Date().getDate() > 28 ? 28 : new Date().getDate(),
  staffCode: '', bankId: null, accountNumber: '', attachments: [] as Photo[],
};

export const useLoanDraft = create<Draft>((set) => ({ ...initial, set: (p) => set(p), reset: () => set(initial) }));

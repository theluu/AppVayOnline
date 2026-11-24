import { create } from 'zustand';

type Signing = {
  contractId: string | null;
  faceB64: string | null;
  method: 'SMS' | 'SMART_OTP' | null;
  challengeId: string | null;
  set: (p: Partial<Omit<Signing, 'set' | 'reset'>>) => void;
  reset: () => void;
};

const initial = { contractId: null, faceB64: null, method: null, challengeId: null };

/** Trạng thái tạm của luồng ký: khuôn mặt → chữ ký → OTP. */
export const useSigning = create<Signing>((set) => ({ ...initial, set: (p) => set(p), reset: () => set(initial) }));

/** Bỏ tiền tố data URL (data:image/png;base64,) để gửi base64 thuần. */
export const stripDataUrl = (s: string) => s.replace(/^data:[^;]+;base64,/, '');

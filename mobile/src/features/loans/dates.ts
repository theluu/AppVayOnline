const pad = (n: number) => String(n).padStart(2, '0');

/** Ngày trả kỳ đầu: ngày `day` của tháng kế tiếp (khớp backend build_schedule). */
export function firstPaymentDate(today: Date, day: number): string {
  const m = today.getMonth() + 1;
  const y = today.getFullYear() + Math.floor(m / 12);
  return `${y}-${pad((m % 12) + 1)}-${pad(day)}`;
}

/** Same window as backend `DUE_SOON_DAYS`. */
export const DUE_SOON_DAYS = 3;
export type DueState = { kind: 'SOON' | 'TODAY' | 'OVERDUE'; days: number } | null;

/** Classifies the next due date for the loan notice/badge (design: Sắp đến hạn / Đến hạn / Quá hạn N ngày). */
export function dueState(dueDate: string | null | undefined, today: Date): DueState {
  if (!dueDate) return null;
  const [y, m, d] = dueDate.split('-').map(Number);
  const due = Date.UTC(y, m - 1, d);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((due - now) / 86_400_000);
  if (diff < 0) return { kind: 'OVERDUE', days: -diff };
  if (diff === 0) return { kind: 'TODAY', days: 0 };
  if (diff <= DUE_SOON_DAYS) return { kind: 'SOON', days: diff };
  return null;
}

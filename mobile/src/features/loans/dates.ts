const pad = (n: number) => String(n).padStart(2, '0');

/** Ngày trả kỳ đầu: ngày `day` của tháng kế tiếp (khớp backend build_schedule). */
export function firstPaymentDate(today: Date, day: number): string {
  const m = today.getMonth() + 1;
  const y = today.getFullYear() + Math.floor(m / 12);
  return `${y}-${pad((m % 12) + 1)}-${pad(day)}`;
}

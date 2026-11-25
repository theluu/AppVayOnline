import { useTranslation } from 'react-i18next';

import { formatDate } from '@/lib/format';
import { NoticeBox, type NoticeTone } from '@/ui';

import type { DueState } from './dates';

const TONE: Record<NonNullable<DueState>['kind'], NoticeTone> = { SOON: 'info', TODAY: 'warning', OVERDUE: 'danger' };

/** Loan "Thông báo" box: blue when due soon, orange on the day, red when overdue (design: Khoản Vay : Detail). */
export function DueNotice({ state, dueDate, onPay }: { state: NonNullable<DueState>; dueDate: string; onPay: () => void }) {
  const { t } = useTranslation();
  const date = formatDate(dueDate);
  const text = {
    SOON: [t('loans.dueSoon'), t('loans.dueSoonBody', { date })],
    TODAY: [t('loans.dueToday'), t('loans.dueTodayBody', { date })],
    OVERDUE: [t('loans.overdue', { n: state.days }), t('loans.overdueBody', { n: state.days, date })],
  }[state.kind];
  return <NoticeBox tone={TONE[state.kind]} title={text[0]} body={text[1]} action={t('loans.payNow')} onAction={onPay} />;
}

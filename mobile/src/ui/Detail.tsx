import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, font, radius, space } from '@/theme';

import { StatusBadge } from './misc';
import { Text } from './typography';

/** "Trạng thái  [BADGE]" bar under the header of contract/loan details. */
export function StatusRow({ label, status, statusLabel }: { label: string; status: string; statusLabel: string }) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusLabel}>{label}</Text>
      <StatusBadge status={status} label={statusLabel} />
    </View>
  );
}

export type NoticeTone = 'info' | 'warning' | 'danger' | 'neutral' | 'success';
const TONES: Record<NoticeTone, { bg: string; border: string }> = {
  info: { bg: '#E8F3FD', border: '#4A9BEA' },
  warning: { bg: '#FFF7F2', border: '#F7793F' },
  danger: { bg: '#FFF0F0', border: '#EB5757' },
  neutral: { bg: '#F5F6FA', border: '#D9DCE3' },
  success: { bg: '#EFF8EF', border: '#8BCB8B' },
};

/** Coloured message box (design: loan/contract "Thông báo", notification cards). */
export function NoticeBox({ tone, title, body, action, onAction, footer, style }: {
  tone: NoticeTone; title?: string; body?: string; action?: string; onAction?: () => void; footer?: ReactNode;
  style?: ViewStyle;
}) {
  const c = TONES[tone];
  return (
    <View style={[styles.notice, { backgroundColor: c.bg, borderColor: c.border }, style]}>
      {!!title && <Text style={styles.noticeTitle}>{title}</Text>}
      {!!body && <Text style={[styles.noticeBody, !title && { color: colors.text }]}>{body}</Text>}
      {!!action && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.noticeAction}>→ {action}</Text>
        </Pressable>
      )}
      {footer}
    </View>
  );
}

/** White panel with a section title ("Thông tin khoản vay", "Hình thức giải ngân"...). */
export function InfoCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      {!!title && <Text style={styles.cardTitle}>{title}</Text>}
      {children}
    </View>
  );
}

/** Label/value pair; `half` puts two side by side. */
export function InfoField({ label, value, half }: { label: string; value?: string | null; half?: boolean }) {
  return (
    <View style={[styles.field, half && { flex: 1 }]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value || '—'}</Text>
    </View>
  );
}

export function InfoPair({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: space.lg }}>{children}</View>;
}

/** Two tabs with a red underline (loan detail). `dot` marks a tab with a red dot. */
export function UnderlineTabs<K extends string>({ tabs, value, onChange }: {
  tabs: { key: K; label: string; dot?: boolean }[]; value: K; onChange: (k: K) => void;
}) {
  return (
    <View style={styles.uTabs}>
      {tabs.map((tab) => {
        const on = tab.key === value;
        return (
          <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={[styles.uTab, on && styles.uTabOn]}>
            <Text style={[styles.uTabText, on && { color: colors.text }]}>{tab.label}</Text>
            {tab.dot && <View style={styles.dot} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Horizontal filter chips with a count pill (contract list). */
export function ChipTabs<K extends string>({ tabs, value, onChange }: {
  tabs: { key: K; label: string; count: number }[]; value: K; onChange: (k: K) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}
      style={{ backgroundColor: colors.white, flexGrow: 0 }}>
      {tabs.map((tab) => {
        const on = tab.key === value;
        return (
          <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.chipText, on && { color: colors.white }]}>{tab.label}</Text>
            <View style={[styles.count, on && { backgroundColor: colors.white }]}>
              <Text style={[styles.countText, on && { color: colors.primary }]}>{tab.count}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.white,
    paddingHorizontal: space.lg, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  statusLabel: { fontSize: font.body, fontWeight: '500', color: colors.text },
  notice: { borderWidth: 1, borderRadius: 10, padding: space.lg, gap: 6 },
  noticeTitle: { fontSize: font.body, fontWeight: '600', color: colors.text },
  noticeBody: { fontSize: 15, lineHeight: 22, color: colors.textMuted },
  noticeAction: { fontSize: font.body, fontWeight: '700', color: colors.text, marginTop: 2 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg, marginHorizontal: space.lg, marginTop: space.lg },
  cardTitle: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.lg },
  field: { marginBottom: space.md },
  fieldLabel: { fontSize: font.tiny, color: colors.textMuted, marginBottom: 2 },
  fieldValue: { fontSize: font.body, color: colors.text },
  uTabs: { flexDirection: 'row', backgroundColor: colors.white, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  uTab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent', flexDirection: 'row', justifyContent: 'center' },
  uTabOn: { borderBottomColor: colors.primary },
  uTabText: { fontSize: font.body, color: colors.textMuted },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginLeft: 2, marginTop: -10 },
  chips: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, height: 36, borderRadius: 8,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted },
  count: { minWidth: 20, height: 20, borderRadius: 4, paddingHorizontal: 5, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
});

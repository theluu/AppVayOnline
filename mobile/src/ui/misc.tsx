import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './typography';

import { colors, font, radius, space } from '@/theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export function Field({ label, value, style }: { label: string; value?: string | null; style?: ViewStyle }) {
  return (
    <View style={[{ marginBottom: space.md }, style]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value || '—'}</Text>
    </View>
  );
}

const BADGE: Record<string, { bg: string; fg: string }> = {
  UNSIGNED: { bg: colors.primarySoft, fg: colors.primary },
  PENDING_APPROVAL: { bg: colors.infoSoft, fg: colors.info },
  ACTIVE: { bg: colors.primarySoft, fg: colors.primary },
  SETTLED: { bg: colors.successSoft, fg: colors.success },
  CANCELLED: { bg: colors.greySoft, fg: colors.grey },
  PAID: { bg: colors.successSoft, fg: colors.success },
  OVERDUE: { bg: colors.primarySoft, fg: colors.primary },
  DUE_SOON: { bg: '#FEF3E7', fg: colors.warning },
  UPCOMING: { bg: colors.greySoft, fg: colors.grey },
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const c = BADGE[status] ?? BADGE.UPCOMING;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.fg }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

export function Checkbox({
  checked, onChange, children,
}: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={[styles.check, checked && { backgroundColor: colors.successSoft, borderColor: colors.successSoft }]}>
      <View style={[styles.box, checked && { backgroundColor: colors.success, borderColor: colors.success }]}>
        {checked && <Ionicons name="checkmark" size={14} color={colors.white} />}
      </View>
      <Text style={styles.checkText}>{children}</Text>
    </Pressable>
  );
}

export const ICON_BG: Record<string, string> = {
  red: '#F7685B', blue: '#3B9AF5', orange: '#F78A4E', green: '#5FB35F', teal: '#26B5A0', purple: '#9B86E8',
};

export function ListItem({
  title, icon, tint = 'red', onPress, badge, subtitle, right, flat, small, titleStyle,
}: {
  title: string; icon?: keyof typeof Ionicons.glyphMap; tint?: keyof typeof ICON_BG; onPress?: () => void;
  badge?: number; subtitle?: string; right?: ReactNode;
  /** Full-width row with a divider instead of a floating card (design: product list, profile menu). */
  flat?: boolean;
  /** Smaller icon tile (profile menu). */
  small?: boolean;
  titleStyle?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [flat ? styles.flatItem : styles.item, small && styles.smallItem, pressed && { opacity: 0.8 }]}>
      {icon && (
        <View style={[small ? styles.itemIconSmall : styles.itemIcon, { backgroundColor: ICON_BG[tint] }]}>
          <Ionicons name={icon} size={small ? 14 : 20} color={colors.white} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[styles.itemTitle, small && { fontSize: 15 }, titleStyle]}>{title}</Text>
        {!!subtitle && <Text style={styles.muted}>{subtitle}</Text>}
      </View>
      {!!badge && (
        <View style={styles.count}>
          <Text style={styles.countText}>{badge}</Text>
        </View>
      )}
      {right ?? <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
    </Pressable>
  );
}

export const ILLUSTRATIONS = {
  onboarding1: require('../../assets/images/design/onboarding-1.png'),
  onboarding2: require('../../assets/images/design/onboarding-2.png'),
  onboarding3: require('../../assets/images/design/onboarding-3.png'),
  prelogin: require('../../assets/images/design/prelogin.png'),
  verifying: require('../../assets/images/design/verifying.png'),
} satisfies Record<string, ImageSourcePropType>;

/** Design illustration if `image` is given, otherwise an icon placeholder. */
export function Illustration({
  icon, image, height = 240,
}: { icon?: keyof typeof Ionicons.glyphMap; image?: keyof typeof ILLUSTRATIONS; height?: number }) {
  if (image) {
    return (
      <View style={styles.illu}>
        <Image source={ILLUSTRATIONS[image]} style={{ width: '100%', height }} resizeMode="contain" />
      </View>
    );
  }
  return (
    <View style={styles.illu}>
      <View style={styles.illuInner}>
        <Ionicons name={icon ?? 'image-outline'} size={72} color={colors.primary} />
      </View>
    </View>
  );
}

export function Notice({ children, tone = 'warning' }: { children: ReactNode; tone?: 'warning' | 'info' }) {
  const s = tone === 'info'
    ? { backgroundColor: colors.infoSoft, borderColor: colors.info }
    : { backgroundColor: '#FFF5F0', borderColor: '#F7B9A6' };
  return <View style={[styles.notice, s]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, marginBottom: space.md },
  h1: { fontSize: font.h1, fontWeight: '600', color: colors.text, marginBottom: space.sm, lineHeight: 38 },
  muted: { fontSize: 15, color: colors.textMuted, lineHeight: 22 },
  section: { fontSize: font.tiny, fontWeight: '700', color: colors.text, marginTop: space.lg, marginBottom: space.sm, letterSpacing: 0.5 },
  fieldLabel: { fontSize: font.tiny, color: colors.textMuted, marginBottom: 2 },
  fieldValue: { fontSize: font.body, color: colors.text },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  check: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.border, marginBottom: space.md,
  },
  box: {
    width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: colors.textMuted,
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  checkText: { flex: 1, fontSize: font.small, color: colors.text },
  item: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: 16,
    borderRadius: radius.lg, marginBottom: space.md, gap: 14,
  },
  flatItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: space.lg,
    paddingVertical: 18, gap: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  smallItem: { paddingVertical: 13 },
  itemIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  itemIconSmall: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: font.body, color: colors.text },
  count: {
    minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 6,
  },
  countText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  illu: { alignItems: 'center', marginVertical: space.xl },
  illuInner: {
    width: 180, height: 180, borderRadius: 90, backgroundColor: colors.primarySoft, alignItems: 'center',
    justifyContent: 'center',
  },
  notice: { borderWidth: 1, borderRadius: radius.md, padding: space.md, marginBottom: space.md },
});

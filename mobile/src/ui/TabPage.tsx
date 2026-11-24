import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';

import { Text } from './typography';

/** Red header with avatar, name, customer code and QR button, over a rounded sheet (Home / Notifications / Profile). */
export function TabPage({ children }: { children: ReactNode }) {
  const user = useAuth((s) => s.user);
  const name = user?.full_name ?? user?.phone ?? '';
  const initial = name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() ?? '?';
  return (
    <View style={styles.root}>
      <View pointerEvents="none" style={styles.decoA} />
      <View pointerEvents="none" style={styles.decoB} />
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.code}>{user?.customer_code}</Text>
          </View>
          <Pressable style={styles.qr} onPress={() => router.push('/qr')} accessibilityLabel="qr">
            <Ionicons name="scan-outline" size={22} color={colors.white} />
          </Pressable>
        </View>
      </SafeAreaView>
      <View style={styles.sheet}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EF4B43', overflow: 'hidden' },
  decoA: { position: 'absolute', top: -40, right: -30, width: 210, height: 170, borderRadius: 60, backgroundColor: '#F2625A' },
  decoB: { position: 'absolute', top: 40, left: -80, width: 180, height: 140, borderRadius: 60, backgroundColor: '#F0574F' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.lg, gap: space.md },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)',
  },
  avatarText: { fontSize: 17, fontWeight: '700', color: colors.primary },
  name: { color: colors.white, fontSize: font.h3 - 1, fontWeight: '600' },
  code: { color: colors.white, opacity: 0.9, fontSize: font.tiny, marginTop: 2 },
  qr: {
    width: 40, height: 40, borderRadius: radius.sm + 2, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: { flex: 1, backgroundColor: colors.bg, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' },
});

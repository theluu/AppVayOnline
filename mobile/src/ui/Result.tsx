import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, space } from '@/theme';

import { Button } from './Button';
import { Text } from './typography';

type Props = {
  ok: boolean;
  title: string;
  body?: string;
  primary: { title: string; onPress: () => void };
  /** Red text link under the button ("Thoát" in the design). */
  secondary?: { title: string; onPress: () => void };
};

/** Full-screen success/failure page (design: "Gui Ho So Vay : Success / Fail"). */
export function ResultView({ ok, title, body, primary, secondary }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <View pointerEvents="none" style={[styles.deco, styles.decoLeft]} />
      <View pointerEvents="none" style={[styles.deco, styles.decoTop]} />
      <View pointerEvents="none" style={[styles.deco, styles.decoRight]} />
      <View style={styles.center}>
        <View style={[styles.icon, { backgroundColor: ok ? colors.success : '#F7793F' }]}>
          <Ionicons name={ok ? 'checkmark' : 'close'} size={30} color={colors.white} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {!!body && <Text style={styles.body}>{body}</Text>}
      </View>
      <View style={styles.footer}>
        <Button title={primary.title} onPress={primary.onPress} />
        {secondary && (
          <Pressable onPress={secondary.onPress} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>{secondary.title}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const DECO = '#F7F8FC';
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white, overflow: 'hidden' },
  deco: { position: 'absolute', backgroundColor: DECO, borderRadius: 48 },
  decoLeft: { left: -60, top: 40, width: 180, height: 420 },
  decoTop: { right: -40, top: -60, width: 220, height: 150 },
  decoRight: { right: -80, top: 320, width: 200, height: 460 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  icon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg },
  title: { fontSize: 22, fontWeight: '600', color: colors.text, textAlign: 'center' },
  body: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: space.sm },
  footer: { padding: space.lg, paddingBottom: space.xl },
  link: { alignItems: 'center', paddingVertical: space.lg },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: font.body - 1 },
});

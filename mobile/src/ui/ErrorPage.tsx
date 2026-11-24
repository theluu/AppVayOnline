import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

import { Button } from './Button';
import { Text } from './typography';

/** Full-screen error page (design: "404" / "Connection Lost"). */
export function ErrorPage({ kind, title, body, action }: {
  kind: 'notFound' | 'offline'; title: string; body: string; action: { title: string; onPress: () => void };
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <View pointerEvents="none" style={[styles.deco, { left: -60, top: 40, width: 180, height: 420 }]} />
      <View pointerEvents="none" style={[styles.deco, { right: -40, top: -60, width: 220, height: 150 }]} />
      <View pointerEvents="none" style={[styles.deco, { right: -80, top: 320, width: 200, height: 460 }]} />
      <View style={styles.art}>
        <View style={styles.tile}>
          <Ionicons name={kind === 'offline' ? 'wifi' : 'sad-outline'} size={140} color="#DDE1E8" />
        </View>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <Button title={action.title} onPress={action.onPress} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white, overflow: 'hidden' },
  deco: { position: 'absolute', backgroundColor: '#F7F8FC', borderRadius: 48 },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tile: {
    width: 250, height: 250, borderRadius: 56, backgroundColor: '#F1F3F7', alignItems: 'center', justifyContent: 'center',
  },
  text: { padding: space.lg, paddingBottom: space.xl },
  title: { fontSize: 22, lineHeight: 32, fontWeight: '500', color: colors.text },
  body: { fontSize: 14, color: colors.textMuted, marginTop: space.sm, marginBottom: space.xl },
});

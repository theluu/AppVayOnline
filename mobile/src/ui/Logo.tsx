import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

/** Logo chữ tạm thời – thay bằng logo SNF export từ Figma. */
export function Logo() {
  return (
    <View style={styles.row}>
      <Text style={[styles.t, { color: colors.primary }]}>S</Text>
      <Text style={[styles.t, { color: '#F2994A', fontSize: 22 }]}>n</Text>
      <Text style={[styles.t, { color: '#1E3A8A' }]}>F</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  t: { fontSize: 28, fontWeight: '900', fontStyle: 'italic' },
});

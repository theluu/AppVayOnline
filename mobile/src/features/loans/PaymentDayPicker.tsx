import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { colors } from '@/theme';

const MAX_DAY = 28; // 29-31 bị khoá để tránh tháng thiếu ngày

export function PaymentDayPicker({ value, onChange }: { value: number; onChange: (d: number) => void }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
        const disabled = d > MAX_DAY;
        const on = d === value;
        return (
          <Pressable key={d} disabled={disabled} onPress={() => onChange(d)} style={styles.cell} accessibilityLabel={`day-${d}`}>
            <View style={[styles.dot, on && styles.on]}>
              <Text style={[styles.t, disabled && styles.disabled, on && styles.onText]}>{d}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', marginVertical: 4 },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.primary },
  t: { color: colors.text, fontSize: 15 },
  onText: { color: colors.white, fontWeight: '700' },
  disabled: { color: colors.border },
});

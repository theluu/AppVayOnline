import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, radius, space } from '@/theme';

import type { Bank } from './types';

export function BankPicker({
  banks, value, onChange, label,
}: {
  banks: Bank[]; value: string | null; onChange: (id: string) => void;
  /** Flat row with a small label above the value (design: Hoan Thanh Ho So Vay). */
  label?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const selected = banks.find((b) => b.id === value);
  const needle = q.trim().toLowerCase();
  const list = needle
    ? banks.filter((b) => `${b.short_name} ${b.name} ${b.code}`.toLowerCase().includes(needle))
    : banks;

  return (
    <>
      {label ? (
        <Pressable testID="bank-picker" onPress={() => setOpen(true)} style={styles.rowField}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue} numberOfLines={1}>
              {selected ? `${selected.short_name} – ${selected.name}` : t('loan.chooseBank')}
            </Text>
          </View>
          <Ionicons name="caret-down" size={14} color={colors.text} />
        </Pressable>
      ) : (
        <Pressable testID="bank-picker" onPress={() => setOpen(true)} style={styles.field}>
          <Text style={[styles.fieldText, !selected && { color: colors.textMuted }]} numberOfLines={1}>
            {selected ? `${selected.short_name} – ${selected.name}` : t('loan.chooseBank')}
          </Text>
          <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
        </Pressable>
      )}
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('loan.chooseBank')}</Text>
            <Pressable accessibilityLabel="close" onPress={() => setOpen(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>
          <TextInput value={q} onChangeText={setQ} placeholder="Vietcombank, VCB..." style={styles.search} autoCorrect={false} />
          <FlatList
            data={list}
            keyExtractor={(b) => b.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => {
                  onChange(item.id);
                  setOpen(false);
                }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.short}>{item.short_name}</Text>
                  <Text style={styles.name}>{item.name}</Text>
                </View>
                {item.id === value && <Ionicons name="checkmark" size={20} color={colors.primary} />}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row', alignItems: 'center', height: 52, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: space.md, marginBottom: space.md,
  },
  fieldText: { flex: 1, fontSize: font.body, color: colors.text },
  rowField: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rowLabel: { fontSize: 15, color: colors.textMuted, marginBottom: 2 },
  rowValue: { fontSize: font.body, fontWeight: '600', color: colors.text },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.lg },
  title: { fontSize: font.h3, fontWeight: '700', color: colors.text },
  search: {
    marginHorizontal: space.lg, height: 44, borderRadius: radius.md, backgroundColor: colors.bg,
    paddingHorizontal: space.md, marginBottom: space.sm,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  short: { fontSize: font.body, fontWeight: '600', color: colors.text },
  name: { fontSize: font.tiny, color: colors.textMuted },
});

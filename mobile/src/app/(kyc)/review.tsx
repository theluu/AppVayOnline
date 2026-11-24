import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { kycApi } from '@/features/kyc/api';
import { type Extracted, useKyc } from '@/features/kyc/store';
import { showError } from '@/lib/errors';
import { colors, font, radius, space } from '@/theme';
import { Button, Screen, TextField } from '@/ui';
import { Text } from '@/ui/typography';

const FIELDS: [keyof Extracted, string][] = [
  ['full_name', 'kyc.fullName'], ['dob', 'kyc.dob'], ['id_number', 'kyc.idNumber'], ['issue_date', 'kyc.issueDate'],
  ['issue_place', 'kyc.issuePlace'], ['hometown', 'kyc.hometown'], ['address', 'kyc.address'],
];

export default function Review() {
  const { t } = useTranslation();
  const { kycId, extracted, selfie, front, back } = useKyc();
  const [form, setForm] = useState<Extracted>(extracted!);
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try {
      const profile = await kycApi.confirm(kycId!, form);
      router.replace({ pathname: '/success', params: { profile: JSON.stringify(profile) } });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };
  if (!extracted) return null;
  const thumbs = [
    [selfie, t('kyc.thumbSelfie')],
    [front, t('kyc.thumbFront')],
    [back, t('kyc.thumbBack')],
  ] as const;
  return (
    <Screen back title="" bg={colors.bg} footer={<Button title={t('common.continue')} loading={loading} onPress={submit} />}>
      <Text style={styles.title}>{t('kyc.resultTitle')}</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('kyc.matched')}</Text>
        <View style={styles.thumbs}>
          {thumbs.map(([photo, label]) => (
            <View key={label} style={{ flex: 1 }}>
              <View style={styles.thumb}>
                {photo?.uri ? <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} /> : null}
                <Ionicons name="checkmark-circle" size={20} color={colors.success} style={styles.check} />
              </View>
              <Text style={styles.thumbLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('kyc.idInfo')}</Text>
        {FIELDS.map(([k, label]) => (
          <TextField key={k} label={t(label)} value={form[k]} onChangeText={(v) => setForm({ ...form, [k]: v })} />
        ))}
        <View style={styles.genderBox}>
          <Text style={styles.genderLabel}>{t('kyc.gender')}</Text>
          <View style={{ flexDirection: 'row', gap: space.xl }}>
            {(['Nam', 'Nữ'] as const).map((g) => (
              <Pressable key={g} onPress={() => setForm({ ...form, gender: g })} style={styles.radioRow} accessibilityRole="radio"
                accessibilityState={{ checked: form.gender === g }}>
                <View style={[styles.radio, form.gender === g && styles.radioOn]}>
                  {form.gender === g && <View style={styles.radioDot} />}
                </View>
                <Text style={{ fontSize: 15, color: colors.text }}>{g === 'Nam' ? t('kyc.male') : t('kyc.female')}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '600', color: colors.text, marginBottom: space.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg, marginBottom: space.md },
  cardTitle: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.md },
  thumbs: { flexDirection: 'row', gap: space.sm },
  thumb: { aspectRatio: 1.05, borderRadius: 8, backgroundColor: '#EEEFF2', overflow: 'hidden' },
  check: { position: 'absolute', top: 4, right: 4, backgroundColor: colors.white, borderRadius: 10 },
  thumbLabel: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  genderBox: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 14, marginBottom: 12 },
  genderLabel: { fontSize: font.tiny, color: colors.textMuted, marginBottom: 6 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.success },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success },
});

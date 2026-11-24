import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { kycApi } from '@/features/kyc/api';
import { type Extracted, useKyc } from '@/features/kyc/store';
import { showError } from '@/lib/errors';
import { space } from '@/theme';
import { Button, Checkbox, Muted, Screen, TextField } from '@/ui';

const FIELDS: [keyof Extracted, string][] = [
  ['full_name', 'kyc.fullName'], ['dob', 'kyc.dob'], ['id_number', 'kyc.idNumber'], ['issue_date', 'kyc.issueDate'],
  ['issue_place', 'kyc.issuePlace'], ['hometown', 'kyc.hometown'], ['address', 'kyc.address'],
];

export default function Review() {
  const { t } = useTranslation();
  const { kycId, extracted } = useKyc();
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
  return (
    <Screen back title={t('kyc.reviewTitle')} footer={<Button title={t('common.confirm')} loading={loading} onPress={submit} />}>
      <Muted style={{ marginBottom: space.lg }}>{t('kyc.reviewBody')}</Muted>
      {FIELDS.map(([k, label]) => (
        <TextField key={k} label={t(label)} value={form[k]} onChangeText={(v) => setForm({ ...form, [k]: v })} />
      ))}
      <View style={{ flexDirection: 'row', gap: space.md }}>
        {(['Nam', 'Nữ'] as const).map((g) => (
          <View key={g} style={{ flex: 1 }}>
            <Checkbox checked={form.gender === g} onChange={() => setForm({ ...form, gender: g })}>
              {g === 'Nam' ? t('kyc.male') : t('kyc.female')}
            </Checkbox>
          </View>
        ))}
      </View>
    </Screen>
  );
}

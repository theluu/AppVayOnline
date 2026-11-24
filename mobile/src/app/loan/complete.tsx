import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { applyLoan, uploadFile, useBanks } from '@/features/loans/api';
import { BankPicker } from '@/features/loans/BankPicker';
import { useLoanDraft } from '@/features/loans/draft';
import { Steps } from '@/features/loans/Steps';
import { pickImage } from '@/lib/camera';
import { showError } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { isAccountNumber, termToMonths } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';
import { Button, Checkbox, Field, Notice, Screen, TextField } from '@/ui';

const MAX_ATTACH = 5;

export default function CompleteApplication() {
  const { t } = useTranslation();
  const d = useLoanDraft();
  const user = useAuth((s) => s.user);
  const banks = useBanks().data ?? [];
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);

  const accountOk = isAccountNumber(d.accountNumber);
  const valid = !!d.productId && !!d.bankId && accountOk && agree;

  const addPhoto = async () => {
    const p = await pickImage();
    if (p) d.set({ attachments: [...d.attachments, p].slice(0, MAX_ATTACH) });
  };

  const submit = async () => {
    if (!d.productId || !d.bankId) return;
    setBusy(true);
    try {
      const attachment_keys: string[] = [];
      for (const p of d.attachments) attachment_keys.push(await uploadFile(p));
      const c = await applyLoan({
        product_id: d.productId,
        amount: d.amount,
        term_months: termToMonths(d.termValue, d.termUnit),
        payment_day: d.paymentDay,
        bank_id: d.bankId,
        account_number: d.accountNumber,
        attachment_keys,
        staff_code: d.staffCode.trim() || null,
      });
      d.reset();
      router.replace({ pathname: '/loan/result', params: { id: c.id, code: c.code } });
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={t('loan.title')}
      bg={colors.bg}
      contentStyle={{ paddingHorizontal: 0, paddingTop: 0 }}
      footer={<Button title={t('common.confirm')} disabled={!valid} loading={busy} onPress={submit} />}>
      <Steps step={2} />
      <View style={styles.section}>
        <Notice>
          <Text style={styles.noticeText}>{t('loan.ownAccount')}</Text>
        </Notice>
        <Text style={styles.label}>{t('loan.bank')}</Text>
        <BankPicker banks={banks} value={d.bankId} onChange={(id) => d.set({ bankId: id })} />
        <TextField
          label={t('loan.account')}
          value={d.accountNumber}
          onChangeText={(s) => d.set({ accountNumber: s.replace(/\D/g, '') })}
          keyboardType="number-pad"
          maxLength={20}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.attach')}</Text>
        <View style={styles.thumbs}>
          {d.attachments.map((p, i) => (
            <View key={p.uri + i}>
              <Image source={{ uri: p.uri }} style={styles.thumb} />
              <Pressable
                accessibilityLabel={`remove-${i}`}
                style={styles.remove}
                onPress={() => d.set({ attachments: d.attachments.filter((_, j) => j !== i) })}>
                <Ionicons name="close" size={14} color={colors.white} />
              </Pressable>
            </View>
          ))}
          {d.attachments.length < MAX_ATTACH && (
            <Pressable testID="upload" onPress={addPhoto} style={[styles.thumb, styles.add]}>
              <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
              <Text style={styles.addText}>{t('loan.upload')}</Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.hint}>{t('loan.attachHint')}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.owner')}</Text>
        <Field label={t('kyc.fullName')} value={user?.full_name} />
        <Field label={t('loan.dob')} value={user?.dob ? formatDate(user.dob) : null} />
        <Field label={t('kyc.idNumber')} value={user?.id_number} />
        <Field label={t('profile.phone')} value={user?.phone} />
        <Field label={t('kyc.address')} value={user?.address} />
        <Checkbox checked={agree} onChange={setAgree}>
          {t('common.agree')} <Text style={{ color: colors.primary }}>{t('common.terms')}</Text>
        </Checkbox>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: colors.white, padding: space.lg, marginBottom: 1 },
  label: { fontSize: font.body, color: colors.text, marginBottom: space.md, fontWeight: '600' },
  noticeText: { color: colors.text, fontSize: font.small },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  thumb: { width: 96, height: 96, borderRadius: radius.md },
  add: {
    borderWidth: 1, borderStyle: 'dashed', borderColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  addText: { color: colors.primary, fontSize: font.tiny, marginTop: 4 },
  remove: {
    position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  hint: { color: colors.textMuted, fontSize: font.tiny, marginTop: space.sm },
});

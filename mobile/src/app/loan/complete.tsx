import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, View } from 'react-native';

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
import { Button, Checkbox, InfoCard, InfoField, InfoPair, NoticeBox, Screen } from '@/ui';
import { Text, TextInput } from '@/ui/typography';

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
      footer={
        <>
          <Checkbox checked={agree} onChange={setAgree}>
            {t('common.agree')}{' '}
            <Text style={styles.termsLink} onPress={() => router.push('/terms')}>{t('common.terms')}</Text>
          </Checkbox>
          <Button title={t('loan.submit')} disabled={!valid} loading={busy} onPress={submit} />
        </>
      }>
      <Steps step={2} />
      <View style={styles.section}>
        <NoticeBox tone="warning" body={t('loan.ownAccount')} />
      </View>
      <View style={styles.section}>
        <BankPicker label={t('loan.bank')} banks={banks} value={d.bankId} onChange={(id) => d.set({ bankId: id })} />
      </View>
      <View style={styles.section}>
        <Text style={styles.rowLabel}>{t('loan.account')}</Text>
        <TextInput
          testID="account"
          value={d.accountNumber}
          onChangeText={(s) => d.set({ accountNumber: s.replace(/\D/g, '') })}
          keyboardType="number-pad"
          maxLength={20}
          placeholder="--"
          placeholderTextColor={colors.textMuted}
          style={styles.rowInput}
        />
        {accountOk && !!user?.full_name && (
          <View style={{ marginTop: space.lg }}>
            <Text style={styles.rowLabel}>{t('loan.accountOwner')}</Text>
            <Text style={styles.rowValue}>{user.full_name}</Text>
          </View>
        )}
      </View>
      <View style={[styles.section, { marginBottom: 0 }]}>
        <Text style={styles.label}>{t('loan.attach')}</Text>
        {d.attachments.length > 0 && (
          <View style={styles.files}>
            {d.attachments.map((p, i) => (
              <View key={p.uri + i} style={styles.file}>
                <Image source={{ uri: p.uri }} style={styles.fileThumb} />
                <Text style={styles.fileName} numberOfLines={1}>IMG_{String(i + 1).padStart(4, '0')}</Text>
                <Pressable accessibilityLabel={`remove-${i}`} hitSlop={8}
                  onPress={() => d.set({ attachments: d.attachments.filter((_, j) => j !== i) })}>
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
        {d.attachments.length < MAX_ATTACH && (
          <Pressable testID="upload" onPress={addPhoto} style={styles.uploadBtn}>
            <Ionicons name="add" size={20} color={colors.text} />
            <Text style={styles.uploadText}>{t('loan.upload')}</Text>
          </Pressable>
        )}
        <Text style={styles.hint}>{t('loan.attachHint')}</Text>
      </View>
      <InfoCard title={t('loan.owner')}>
        <InfoField label={t('kyc.fullName')} value={user?.full_name} />
        <InfoPair>
          <InfoField half label={t('loan.dob')} value={user?.dob ? formatDate(user.dob) : null} />
          <InfoField half label={t('kyc.gender')} value={user?.gender} />
        </InfoPair>
        <InfoField label={t('kyc.idNumber')} value={user?.id_number} />
        <InfoField label={t('kyc.hometown')} value={user?.hometown} />
        <InfoField label={t('kyc.address')} value={user?.address} />
        <InfoField label={t('profile.issueDate')} value={user?.id_issue_date ? formatDate(user.id_issue_date) : null} />
        <InfoField label={t('kyc.issuePlace')} value={user?.id_issue_place} />
      </InfoCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: colors.white, padding: space.lg, marginBottom: 1 },
  label: { fontSize: font.body, color: colors.text, marginBottom: space.md, fontWeight: '600' },
  rowLabel: { fontSize: 15, color: colors.textMuted, marginBottom: 2 },
  rowValue: { fontSize: font.body, fontWeight: '600', color: colors.text },
  rowInput: { fontSize: font.body, fontWeight: '600', color: colors.text, paddingVertical: 2 },
  files: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: space.md, marginBottom: space.md },
  file: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 10 },
  fileThumb: { width: 24, height: 24, borderRadius: 4, backgroundColor: colors.bg },
  fileName: { flex: 1, fontSize: font.body, color: colors.text },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  uploadText: { fontSize: font.body, fontWeight: '600', color: colors.text },
  hint: { color: colors.textMuted, fontSize: 15, marginTop: space.md, lineHeight: 22 },
  termsLink: { textDecorationLine: 'underline', fontWeight: '500' },
});

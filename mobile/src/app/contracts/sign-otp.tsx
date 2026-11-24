import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { contractApi } from '@/features/contracts/api';
import { useSigning } from '@/features/contracts/signing';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { KEYS, secure } from '@/lib/storage';
import { generateTotp } from '@/lib/totp';
import { useAuth } from '@/stores/auth';
import { colors, font, space } from '@/theme';
import { Button, CodeInput, Muted, NoticeBox, Screen } from '@/ui';
import { Text } from '@/ui/typography';

const PERIOD = 30;

export default function SignOtp() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { contractId, method, challengeId } = useSigning();
  const phone = useAuth((s) => s.user?.phone);
  const smart = method === 'SMART_OTP';
  const [secret, setSecret] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!smart) return;
    void secure.get(KEYS.smartOtpSecret).then(setSecret);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [smart]);

  // Smart OTP: the code is derived from the device secret and rolls over every 30s, as in the design.
  const auto = smart && secret ? generateTotp(secret, now) : '';
  const code = typed ?? auto;
  const left = PERIOD - (Math.floor(now / 1000) % PERIOD);

  const confirm = async () => {
    if (!contractId) return;
    setBusy(true);
    try {
      const c = await contractApi.signConfirm(contractId, code, challengeId);
      qc.setQueryData(['contract', c.id], c);
      void qc.invalidateQueries({ queryKey: ['contracts'] });
      useSigning.getState().reset();
      router.dismissAll();
      router.replace({ pathname: '/contracts/sign-result', params: { code: c.code } });
    } catch (e) {
      setError(errorMessage(e));
      setTyped(smart ? null : '');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={smart ? t('contracts.smartOtpHeader') : t('contracts.otpTitle')}
      footer={
        <>
          <NoticeBox tone="warning" style={styles.warning} body={t('contracts.otpWarning')} />
          <Button title={t('common.confirm')} disabled={code.length !== 6} loading={busy} onPress={confirm} />
        </>
      }>
      {smart ? (
        <View style={styles.refresh}>
          <Text style={styles.refreshText}>{t('contracts.otpRefresh', { s: left })}</Text>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(left / PERIOD) * 100}%` }]} />
          </View>
        </View>
      ) : (
        <Muted style={{ marginBottom: space.lg }}>{t('contracts.otpSms', { phone })}</Muted>
      )}
      <Text style={styles.label}>{smart ? t('profile.smartOtp') : t('contracts.otpLabel')}</Text>
      <CodeInput value={code} onChange={(v) => { setError(null); setTyped(v); }} error={!!error} testID="sign-otp" />
      {smart && <Text style={styles.time}>{formatDateTime(new Date(now).toISOString())}</Text>}
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  refresh: { backgroundColor: colors.bg, borderRadius: 10, padding: space.lg, marginBottom: space.lg },
  refreshText: { fontSize: font.body, color: colors.text, marginBottom: space.md },
  track: { height: 3, borderRadius: 2, backgroundColor: colors.border },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  label: { fontSize: font.tiny, fontWeight: '500', color: colors.text, marginBottom: space.sm },
  time: { alignSelf: 'flex-end', marginTop: space.sm, fontSize: font.small, color: colors.textMuted },
  warning: { marginBottom: space.md, paddingVertical: space.md },
});

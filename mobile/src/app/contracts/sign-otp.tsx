import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from '@/ui/typography';

import { contractApi } from '@/features/contracts/api';
import { useSigning } from '@/features/contracts/signing';
import { errorMessage } from '@/lib/errors';
import { currentSmartOtp } from '@/lib/totp';
import { useAuth } from '@/stores/auth';
import { colors, space } from '@/theme';
import { Button, CodeInput, H1, Muted, Screen } from '@/ui';

export default function SignOtp() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { contractId, method, challengeId } = useSigning();
  const phone = useAuth((s) => s.user?.phone);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const smart = method === 'SMART_OTP';

  useEffect(() => {
    if (smart) void currentSmartOtp().then((c) => c && setCode(c));
  }, [smart]);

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
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={t('contracts.otpTitle')}
      footer={<Button title={t('common.confirm')} disabled={code.length !== 6} loading={busy} onPress={confirm} />}>
      <H1>{t('contracts.otpTitle')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{smart ? t('contracts.otpSmart') : t('contracts.otpSms', { phone })}</Muted>
      <CodeInput value={code} onChange={(v) => { setError(null); setCode(v); }} error={!!error} testID="sign-otp" />
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
    </Screen>
  );
}

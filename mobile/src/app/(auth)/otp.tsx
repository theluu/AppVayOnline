import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text } from 'react-native';

import { authApi } from '@/features/auth/api';
import { useCountdown } from '@/features/auth/useCountdown';
import { errorMessage } from '@/lib/errors';
import { colors, space } from '@/theme';
import { CodeInput, H1, Muted, Screen } from '@/ui';

export default function Otp() {
  const { t } = useTranslation();
  const p = useLocalSearchParams<{ challengeId: string; phone: string; flow: 'signup' | 'reset' }>();
  const [challengeId, setChallengeId] = useState(p.challengeId);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { left, restart } = useCountdown(60);

  useEffect(() => {
    if (code.length !== 6) return;
    authApi
      .verifyOtp(challengeId, code)
      .then((token) => router.replace({ pathname: '/set-password', params: { token, flow: p.flow } }))
      .catch((e) => {
        setError(errorMessage(e));
        setCode('');
      });
  }, [code, challengeId, p.flow]);

  const resend = async () => {
    try {
      const r = p.flow === 'signup' ? await authApi.signupStart(p.phone, '') : await authApi.forgotPassword(p.phone);
      setChallengeId(r.challenge_id);
      setError(null);
      restart();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Screen back title="">
      <H1>{t('otp.title')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('otp.subtitle', { phone: p.phone })}</Muted>
      <CodeInput value={code} onChange={(v) => { setError(null); setCode(v); }} error={!!error} testID="otp" />
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
      <Pressable disabled={left > 0} onPress={resend} style={{ marginTop: space.xl, alignSelf: 'center' }}>
        <Text style={{ color: left > 0 ? colors.textMuted : colors.primary, fontWeight: '600' }}>
          {left > 0 ? t('common.resendIn', { s: left }) : t('common.resend')}
        </Text>
      </Pressable>
      {__DEV__ && <Muted style={{ textAlign: 'center', marginTop: space.lg }}>{t('otp.devHint')}</Muted>}
    </Screen>
  );
}

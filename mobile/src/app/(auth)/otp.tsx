import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { authApi } from '@/features/auth/api';
import { useCountdown } from '@/features/auth/useCountdown';
import { errorMessage } from '@/lib/errors';
import { colors, font, space } from '@/theme';
import { Button, CodeInput, Muted, Screen } from '@/ui';
import { Text } from '@/ui/typography';

export default function Otp() {
  const { t } = useTranslation();
  const p = useLocalSearchParams<{ challengeId: string; phone: string; flow: 'signup' | 'reset' }>();
  const [challengeId, setChallengeId] = useState(p.challengeId);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { left, restart } = useCountdown(60);

  const verify = async () => {
    setLoading(true);
    try {
      const token = await authApi.verifyOtp(challengeId, code);
      router.replace({ pathname: '/set-password', params: { token, flow: p.flow } });
    } catch (e) {
      setError(errorMessage(e));
      setCode('');
    } finally {
      setLoading(false);
    }
  };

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
    <Screen
      back
      title={t('otp.header')}
      footer={
        <>
          <View style={styles.timerRow}>
            <Text style={styles.timer}>
              {t('otp.validFor')} <Text style={{ color: colors.primary }}>{left}s</Text>
            </Text>
            <Pressable disabled={left > 0} onPress={resend}>
              <Text style={[styles.resend, left > 0 && { color: colors.textMuted }]}>{t('common.resend')}</Text>
            </Pressable>
          </View>
          <Button title={t('otp.verify')} disabled={code.length !== 6} loading={loading} onPress={verify} />
        </>
      }>
      <Muted style={{ marginBottom: space.lg }}>{t('otp.subtitle', { phone: p.phone })}</Muted>
      <Text style={styles.label}>{t('otp.enter')}</Text>
      <CodeInput value={code} onChange={(v) => { setError(null); setCode(v); }} error={!!error} testID="otp" />
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
      {__DEV__ && <Muted style={{ marginTop: space.lg }}>{t('otp.devHint')}</Muted>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.tiny, fontWeight: '500', color: colors.text, marginBottom: space.sm },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  timer: { fontSize: 15, color: colors.text },
  resend: { fontSize: 15, fontWeight: '700', color: colors.text, textDecorationLine: 'underline' },
});

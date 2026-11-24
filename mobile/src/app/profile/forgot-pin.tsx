import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable } from 'react-native';
import { Text } from '@/ui/typography';

import { authApi } from '@/features/auth/api';
import { useCountdown } from '@/features/auth/useCountdown';
import { profileApi } from '@/features/profile/api';
import { PinFlow } from '@/features/profile/PinFlow';
import { errorMessage } from '@/lib/errors';
import { useAuth } from '@/stores/auth';
import { colors, space } from '@/theme';
import { CodeInput, H1, Muted, Screen } from '@/ui';

export default function ForgotPin() {
  const { t } = useTranslation();
  const phone = useAuth((s) => s.user?.phone);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { left, restart } = useCountdown(60);

  const send = async () => {
    try {
      setChallengeId(await profileApi.forgotPin());
      setError(null);
      restart();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    profileApi
      .forgotPin()
      .then(setChallengeId)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  useEffect(() => {
    if (code.length !== 6 || !challengeId) return;
    authApi
      .verifyOtp(challengeId, code)
      .then(setToken)
      .catch((e) => {
        setError(errorMessage(e));
        setCode('');
      });
  }, [code, challengeId]);

  if (token) {
    return (
      <PinFlow
        title={t('profile.forgotPin')}
        onDone={async (v) => {
          await profileApi.resetPin(token, v.new);
          Alert.alert(t('profile.pinChanged'));
          router.back();
        }}
      />
    );
  }

  return (
    <Screen back title={t('profile.forgotPin')}>
      <H1>{t('otp.title')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('otp.subtitle', { phone })}</Muted>
      <CodeInput value={code} onChange={(v) => { setError(null); setCode(v); }} error={!!error} testID="pin-otp" />
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
      <Pressable disabled={left > 0} onPress={send} style={{ marginTop: space.xl, alignSelf: 'center' }}>
        <Text style={{ color: left > 0 ? colors.textMuted : colors.primary, fontWeight: '600' }}>
          {left > 0 ? t('common.resendIn', { s: left }) : t('common.resend')}
        </Text>
      </Pressable>
    </Screen>
  );
}

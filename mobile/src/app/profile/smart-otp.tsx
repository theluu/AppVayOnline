import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { profileApi } from '@/features/profile/api';
import { errorMessage } from '@/lib/errors';
import { KEYS, secure } from '@/lib/storage';
import { generateTotp } from '@/lib/totp';
import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';
import { Button, CodeInput, H1, Illustration, Muted, Screen } from '@/ui';

function CurrentCode({ secret }: { secret: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = 30 - (Math.floor(now / 1000) % 30);
  return (
    <View style={styles.codeBox}>
      <Text style={styles.code}>{generateTotp(secret, now)}</Text>
      <Text style={styles.left}>{left}s</Text>
    </View>
  );
}

export default function SmartOtp() {
  const { t } = useTranslation();
  const hasPin = useAuth((s) => s.user?.has_pin);
  const [secret, setSecret] = useState<string | null>(null);
  const [asking, setAsking] = useState<'on' | 'off' | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void secure.get(KEYS.smartOtpSecret).then(setSecret);
  }, []);

  const onPin = async (v: string) => {
    setError(null);
    setPin(v);
    if (v.length !== 6) return;
    try {
      if (asking === 'on') await profileApi.activateSmartOtp(v);
      else await profileApi.deactivateSmartOtp(v);
      setSecret(await secure.get(KEYS.smartOtpSecret));
      setAsking(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPin('');
    }
  };

  const start = (mode: 'on' | 'off') => {
    if (!hasPin) return router.push('/profile/create-pin');
    setAsking(mode);
  };

  return (
    <Screen
      back
      title={t('profile.smartOtp')}
      footer={
        secret ? (
          <Button title={t('profile.smartOtpOff')} variant="outline" onPress={() => start('off')} />
        ) : (
          <Button title={hasPin ? t('common.confirm') : t('profile.needPin')} onPress={() => start('on')} />
        )
      }>
      {secret ? (
        <>
          <H1>{t('profile.smartOtpActive')}</H1>
          <Muted>{t('profile.currentCode')}</Muted>
          <CurrentCode secret={secret} />
        </>
      ) : (
        <>
          <Illustration icon="shield-checkmark-outline" />
          <H1>{t('profile.smartOtpTitle')}</H1>
          <Muted>{t('profile.smartOtpBody')}</Muted>
        </>
      )}
      <Modal visible={!!asking} animationType="slide" onRequestClose={() => setAsking(null)}>
        <SafeAreaView style={{ flex: 1, padding: space.lg, backgroundColor: colors.white }}>
          <Pressable onPress={() => setAsking(null)} style={{ alignSelf: 'flex-end', marginBottom: space.lg }}>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('common.cancel')}</Text>
          </Pressable>
          <H1>{t('profile.enterPin')}</H1>
          <CodeInput value={pin} onChange={onPin} secure error={!!error} testID="smart-otp-pin" />
          {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  codeBox: {
    marginTop: space.xl, padding: space.xl, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center',
  },
  code: { fontSize: 40, fontWeight: '800', letterSpacing: 8, color: colors.primary },
  left: { marginTop: space.sm, color: colors.textMuted, fontSize: font.small },
});

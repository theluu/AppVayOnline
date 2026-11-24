import { Ionicons } from '@expo/vector-icons';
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
import { BackButton, Button, Checkbox, CodeInput, H1, Muted, Screen } from '@/ui';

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
  const [agree, setAgree] = useState(false);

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

  const pinModal = (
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
  );

  if (!secret) {
    return (
      <SafeAreaView style={styles.guide}>
        <View pointerEvents="none" style={[styles.deco, { left: -60, top: 40, width: 180, height: 420 }]} />
        <View pointerEvents="none" style={[styles.deco, { right: -40, top: -60, width: 220, height: 150 }]} />
        <View pointerEvents="none" style={[styles.deco, { right: -80, top: 320, width: 200, height: 460 }]} />
        <View style={{ alignItems: 'flex-end' }}>
          <BackButton icon="close" />
        </View>
        <View style={styles.guideBody}>
          <Text style={styles.guideTitle}>{t('profile.smartOtpTitle')}</Text>
          <View style={styles.tile}>
            <Ionicons name="lock-open" size={84} color="#F06C62" />
          </View>
          <Text style={styles.guideText}>{t('profile.smartOtpBody')}</Text>
        </View>
        <Checkbox checked={agree} onChange={setAgree}>
          {t('common.agree')} <Text style={{ textDecorationLine: 'underline', fontWeight: '500' }}>{t('profile.smartOtpTerms')}</Text>
        </Checkbox>
        <Button title={hasPin ? t('common.continue') : t('profile.needPin')} disabled={!agree} onPress={() => start('on')} />
        {pinModal}
      </SafeAreaView>
    );
  }

  return (
    <Screen
      back
      title={t('profile.smartOtp')}
      footer={<Button title={t('profile.smartOtpOff')} variant="outline" onPress={() => start('off')} />}>
      <H1>{t('profile.smartOtpActive')}</H1>
      <Muted>{t('profile.currentCode')}</Muted>
      <CurrentCode secret={secret} />
      {pinModal}
    </Screen>
  );
}

const styles = StyleSheet.create({
  codeBox: {
    marginTop: space.xl, padding: space.xl, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center',
  },
  code: { fontSize: 40, fontWeight: '800', letterSpacing: 8, color: colors.primary },
  left: { marginTop: space.sm, color: colors.textMuted, fontSize: font.small },
  guide: { flex: 1, backgroundColor: colors.white, padding: space.lg, overflow: 'hidden' },
  deco: { position: 'absolute', backgroundColor: '#F7F8FC', borderRadius: 48 },
  guideBody: { flex: 1, alignItems: 'center', paddingTop: space.lg },
  guideTitle: { fontSize: 22, lineHeight: 32, fontWeight: '600', color: colors.text, textAlign: 'center' },
  tile: {
    width: 156, height: 156, borderRadius: 40, backgroundColor: '#FBD3CF', alignItems: 'center', justifyContent: 'center',
    marginVertical: 44,
  },
  guideText: { fontSize: 15, lineHeight: 24, color: colors.textMuted, textAlign: 'center', paddingHorizontal: space.sm },
});

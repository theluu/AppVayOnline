import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { authApi, signIn, signInWithBiometricToken } from '@/features/auth/api';
import { showError } from '@/lib/errors';
import { KEYS, secure } from '@/lib/storage';
import { isPhone } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';
import { Button, H1, LanguageSwitch, Logo, Muted, Screen, TextField } from '@/ui';

export default function Login() {
  const { t } = useTranslation();
  const { rememberedPhone, rememberedName, forgetDevice } = useAuth();
  const [phone, setPhone] = useState(rememberedPhone ?? '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);

  useEffect(() => {
    (async () => {
      const token = await secure.get(KEYS.biometricRefresh);
      const ok = !!token && (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
      setBioAvailable(!!ok && !!rememberedPhone);
    })();
  }, [rememberedPhone]);

  const submit = async () => {
    setLoading(true);
    try {
      await signIn(await authApi.login(phone, password));
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const biometric = async () => {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: t('login.biometricPrompt') });
    if (!r.success) return;
    setLoading(true);
    try {
      await signInWithBiometricToken();
    } catch (e) {
      await secure.del(KEYS.biometricRefresh);
      setBioAvailable(false);
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Button style={{ flex: 1 }} title={t('login.title')} disabled={!isPhone(phone) || !password} loading={loading} onPress={submit} />
          {bioAvailable && (
            <Pressable accessibilityLabel={t('login.biometric')} onPress={biometric} style={styles.bio}>
              <Ionicons name="finger-print" size={28} color={colors.primary} />
            </Pressable>
          )}
        </View>
      }>
      <View style={styles.top}>
        <Logo />
        <LanguageSwitch />
      </View>
      {rememberedPhone ? (
        <>
          <Muted>{t('login.hello')}</Muted>
          <H1>{rememberedName ?? rememberedPhone}</H1>
          <Pressable onPress={async () => { await forgetDevice(); setPhone(''); router.replace('/prelogin'); }}>
            <Text style={styles.link}>{t('login.otherAccount')}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <H1>{t('login.title')}</H1>
          <Muted style={{ marginBottom: space.xl }}>{t('login.subtitle')}</Muted>
          <TextField label={t('signup.phone')} icon="phone-portrait-outline" keyboardType="number-pad" maxLength={10}
            value={phone} onChangeText={setPhone} />
        </>
      )}
      <View style={{ marginTop: rememberedPhone ? space.xl : 0 }}>
        <TextField label={t('password.password')} icon="lock-closed-outline" secure value={password} onChangeText={setPassword} />
      </View>
      <Link href="/forgot-password" style={styles.forgot}>
        {t('login.forgot')}
      </Link>
      {!rememberedPhone && (
        <Text style={styles.center}>
          {t('login.noAccount')}{' '}
          <Text style={styles.link} onPress={() => router.replace('/signup')}>
            {t('login.signup')}
          </Text>
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.xl },
  link: { color: colors.primary, fontWeight: '600', marginTop: 4 },
  forgot: { color: colors.primary, fontWeight: '600', alignSelf: 'flex-end', marginBottom: space.xl },
  center: { textAlign: 'center', color: colors.textMuted, fontSize: font.small },
  bio: {
    width: 52, height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
});

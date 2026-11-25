import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';

import { authApi, signIn, signInWithBiometricToken } from '@/features/auth/api';
import { useContact } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { KEYS, secure } from '@/lib/storage';
import { isPhone } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';
import { BackButton, Button, LanguageSwitch, Logo, Screen, TextField } from '@/ui';
import { Text } from '@/ui/typography';

type Bio = 'face' | 'finger' | null;

function Shortcut({ icon, label, onPress, badge }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; badge?: number;
}) {
  return (
    <Pressable onPress={onPress} style={styles.shortcut} accessibilityRole="button">
      <View>
        <Ionicons name={icon} size={30} color={colors.text} />
        {!!badge && (
          <View style={styles.shortcutBadge}>
            <Text style={styles.shortcutBadgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={styles.shortcutText}>{label}</Text>
    </Pressable>
  );
}

export default function Login() {
  const { t } = useTranslation();
  const { rememberedPhone, rememberedName, forgetDevice } = useAuth();
  const contact = useContact();
  const [phone, setPhone] = useState(rememberedPhone ?? '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [bio, setBio] = useState<Bio>(null);

  useEffect(() => {
    (async () => {
      const token = await secure.get(KEYS.biometricRefresh);
      const ok = !!token && !!rememberedPhone
        && (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
      if (!ok) return setBio(null);
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      setBio(types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) ? 'face' : 'finger');
    })().catch(() => setBio(null));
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
      setBio(null);
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const hotline = () => {
    const n = contact.data?.hotline;
    if (n) void Linking.openURL(`tel:${n.replace(/\s/g, '')}`);
  };
  const name = rememberedName ?? rememberedPhone ?? '';

  return (
    <Screen
      footer={
        <Text style={styles.center}>
          {t('login.noAccount')}{' '}
          <Text style={styles.signup} onPress={() => router.replace('/signup')}>
            {t('login.signup')}
          </Text>
        </Text>
      }>
      <View style={styles.top}>
        <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/prelogin'))} />
        <Logo />
        <LanguageSwitch />
      </View>
      <Text style={styles.title}>{t('login.title')}</Text>
      <Text style={styles.subtitle}>{t('login.subtitle')}</Text>

      {rememberedPhone ? (
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name.trim().split(/\s+/).pop()?.[0]?.toUpperCase()}</Text>
          </View>
          <Text style={styles.userName}>{name}</Text>
        </View>
      ) : (
        <TextField label={t('signup.phone')} icon="phone-portrait-outline" keyboardType="number-pad" maxLength={10}
          value={phone} onChangeText={setPhone} />
      )}
      <TextField label={t('password.password')} icon="lock-closed-outline" secure value={password} onChangeText={setPassword} />

      <View style={styles.links}>
        {rememberedPhone ? (
          <Pressable onPress={async () => { await forgetDevice(); setPhone(''); setPassword(''); }}>
            <Text style={styles.switch}>{t('login.otherAccount')}</Text>
          </Pressable>
        ) : <View />}
        <Pressable onPress={() => router.push('/forgot-password')}>
          <Text style={styles.forgot}>{t('login.forgot')}</Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Button style={{ flex: 1 }} title={t('login.title')} disabled={!isPhone(phone) || !password} loading={loading}
          onPress={submit} />
        {bio && (
          <Pressable accessibilityLabel={t('login.biometric')} onPress={biometric} style={styles.bio}>
            <Ionicons name={bio === 'face' ? 'scan-outline' : 'finger-print'} size={26} color={colors.white} />
          </Pressable>
        )}
      </View>

      <View style={styles.shortcuts}>
        {!!rememberedPhone && (
          <Shortcut icon="notifications-outline" label={t('tabs.notifications')}
            onPress={() => Alert.alert(t('tabs.notifications'), t('login.loginFirst'))} />
        )}
        <Shortcut icon="scan-outline" label={t('tabs.qr')} onPress={() => Alert.alert(t('tabs.qr'), t('qr.body'))} />
        <Shortcut icon="call-outline" label={t('login.hotline')} onPress={hotline} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  title: { fontSize: font.body, fontWeight: '600', color: colors.text },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 2, marginBottom: space.xl },
  userCard: {
    backgroundColor: colors.bg, borderRadius: radius.md, alignItems: 'center', paddingVertical: space.lg,
    marginBottom: space.md,
  },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#F06C62', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.white, marginBottom: space.sm,
  },
  avatarText: { color: colors.white, fontWeight: '700' },
  userName: { fontSize: font.body, fontWeight: '600', color: colors.text },
  links: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -2 },
  switch: { fontSize: 15, fontWeight: '600', color: colors.text },
  forgot: { fontSize: 15, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: 64 },
  bio: {
    width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center',
    justifyContent: 'center',
  },
  shortcuts: { flexDirection: 'row', justifyContent: 'center', gap: 40, marginTop: 64 },
  shortcut: { alignItems: 'center', gap: 8, minWidth: 64 },
  shortcutText: { fontSize: font.tiny, fontWeight: '600', color: colors.text },
  shortcutBadge: {
    position: 'absolute', right: -6, bottom: -2, minWidth: 16, height: 16, borderRadius: 8,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  shortcutBadgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  center: { textAlign: 'center', color: colors.text, fontSize: 15, fontWeight: '600' },
  signup: { color: colors.primary, fontWeight: '600' },
});

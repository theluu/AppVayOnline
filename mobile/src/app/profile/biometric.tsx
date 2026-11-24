import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Switch } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { KEYS, secure } from '@/lib/storage';
import { useAuth } from '@/stores/auth';
import { colors } from '@/theme';
import { ListItem, Muted, Screen } from '@/ui';

export default function Biometric() {
  const { t } = useTranslation();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void secure.get(KEYS.biometricRefresh).then((v) => setOn(!!v));
  }, []);

  const toggle = async (next: boolean) => {
    setBusy(true);
    try {
      if (next) {
        const ok = (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
        if (!ok) return Alert.alert(t('profile.biometricUnavailable'));
        const r = await LocalAuthentication.authenticateAsync({ promptMessage: t('profile.biometric') });
        if (!r.success) return;
        const rt = useAuth.getState().refreshToken;
        if (!rt) return;
        await secure.set(KEYS.biometricRefresh, rt);
        await profileApi.setBiometric(true);
        Alert.alert(t('profile.biometricOn'));
      } else {
        await secure.del(KEYS.biometricRefresh);
        await profileApi.setBiometric(false);
        Alert.alert(t('profile.biometricOff'));
      }
      setOn(next);
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen back title={t('profile.security')} bg={colors.bg}>
      <ListItem
        icon="finger-print-outline"
        tint="green"
        title={t('profile.biometric')}
        right={<Switch value={on} disabled={busy} onValueChange={toggle} trackColor={{ true: colors.primary }} />}
      />
      <Muted>{t('login.biometricPrompt')}</Muted>
    </Screen>
  );
}

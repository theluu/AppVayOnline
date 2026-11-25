import { useTranslation } from 'react-i18next';
import { Switch } from 'react-native';

import { useBiometric } from '@/features/profile/useBiometric';
import { colors } from '@/theme';
import { ListItem, Muted, Screen } from '@/ui';

export default function Biometric() {
  const { t } = useTranslation();
  const { on, busy, toggle } = useBiometric();
  return (
    <Screen back title={t('profile.security')} bg={colors.bg}>
      <ListItem
        icon="finger-print-outline"
        tint="green"
        title={t('profile.biometric')}
        right={<Switch value={on} disabled={busy} onValueChange={toggle} trackColor={{ true: colors.success }} />}
      />
      <Muted>{t('login.biometricPrompt')}</Muted>
    </Screen>
  );
}

import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from '@/ui/typography';

import { colors } from '@/theme';
import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function PreLogin() {
  const { t } = useTranslation();
  return (
    <Screen
      footer={
        <>
          <Button title={t('prelogin.signup')} onPress={() => router.push('/signup')} />
          <Text style={{ textAlign: 'center', color: colors.textMuted, marginVertical: 12 }}>{t('prelogin.haveAccount')}</Text>
          <Button variant="secondary" title={t('prelogin.login')} onPress={() => router.push('/login')} />
        </>
      }>
      <H1>{t('prelogin.title')}</H1>
      <Muted>{t('prelogin.subtitle')}</Muted>
      <Illustration image="prelogin" height={280} />
    </Screen>
  );
}

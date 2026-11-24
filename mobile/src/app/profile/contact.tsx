import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Linking } from 'react-native';

import { useContact } from '@/features/profile/api';
import { colors } from '@/theme';
import { Card, Field, ListItem, Screen } from '@/ui';

export default function Contact() {
  const { t } = useTranslation();
  const { data: c, isLoading } = useContact();
  return (
    <Screen back title={t('profile.contact')} bg={colors.bg}>
      {isLoading || !c ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <ListItem icon="call-outline" tint="green" title={`${t('profile.hotline')}: ${c.hotline}`} onPress={() => Linking.openURL(`tel:${c.hotline.replace(/\s/g, '')}`)} />
          <ListItem icon="mail-outline" tint="blue" title={c.email} onPress={() => Linking.openURL(`mailto:${c.email}`)} />
          <ListItem icon="globe-outline" tint="teal" title={c.website} onPress={() => Linking.openURL(c.website)} />
          <Card>
            <Field label={t('profile.address')} value={c.address} />
            <Field label={t('profile.hours')} value={c.working_hours} />
          </Card>
        </>
      )}
    </Screen>
  );
}

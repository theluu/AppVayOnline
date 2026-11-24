import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Linking } from 'react-native';

import { useContact } from '@/features/profile/api';
import { colors } from '@/theme';
import { ListItem, Screen } from '@/ui';

/** Design: "ContactSupport" – flat rows with a small icon tile, title and grey detail. */
export default function Contact() {
  const { t } = useTranslation();
  const { data: c, isLoading } = useContact();
  const row = { flat: true, small: true, right: false, titleStyle: { fontWeight: '600', fontSize: 14 } } as const;
  return (
    <Screen back title={t('profile.contact')} bg={colors.bg} contentStyle={{ padding: 0 }}>
      {isLoading || !c ? (
        <ActivityIndicator color={colors.primary} style={{ margin: 24 }} />
      ) : (
        <>
          <ListItem {...row} icon="globe-outline" tint="red" title="Website" subtitle={c.website.replace(/^https?:\/\//, '')}
            onPress={() => Linking.openURL(c.website)} />
          <ListItem {...row} icon="call-outline" tint="green" title={t('profile.hotline')} subtitle={c.hotline}
            onPress={() => Linking.openURL(`tel:${c.hotline.replace(/\s/g, '')}`)} />
          <ListItem {...row} icon="mail-outline" tint="blue" title={t('profile.email')} subtitle={c.email}
            onPress={() => Linking.openURL(`mailto:${c.email}`)} />
          <ListItem {...row} icon="location-outline" tint="orange" title={t('profile.address')} subtitle={c.address} />
          <ListItem {...row} icon="time-outline" tint="teal" title={t('profile.hours')} subtitle={c.working_hours} />
        </>
      )}
    </Screen>
  );
}

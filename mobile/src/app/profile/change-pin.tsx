import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable } from 'react-native';
import { Text } from '@/ui/typography';

import { profileApi } from '@/features/profile/api';
import { PinFlow } from '@/features/profile/PinFlow';
import { colors } from '@/theme';

export default function ChangePin() {
  const { t } = useTranslation();
  return (
    <>
      <PinFlow
        title={t('profile.changePin')}
        withOld
        onDone={async (v) => {
          await profileApi.changePin(v.old, v.new);
          Alert.alert(t('profile.pinChanged'));
          router.back();
        }}
      />
      <Pressable onPress={() => router.replace('/profile/forgot-pin')} style={{ position: 'absolute', bottom: 48, alignSelf: 'center' }}>
        <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('profile.forgotPin')}</Text>
      </Pressable>
    </>
  );
}

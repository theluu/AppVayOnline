import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { PinFlow } from '@/features/profile/PinFlow';
import { colors, space } from '@/theme';
import { Text } from '@/ui/typography';

export default function ChangePin() {
  const { t } = useTranslation();
  return (
    <PinFlow
      title={t('profile.changePin')}
      withOld
      footerExtra={
        <Pressable onPress={() => router.replace('/profile/forgot-pin')} style={{ alignSelf: 'center', marginBottom: space.md }}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{t('profile.forgotPin')} ?</Text>
        </Pressable>
      }
      onDone={async (v) => {
        await profileApi.changePin(v.old, v.new);
        Alert.alert(t('profile.pinChanged'));
        router.back();
      }}
    />
  );
}

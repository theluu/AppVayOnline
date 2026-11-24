import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { PinFlow } from '@/features/profile/PinFlow';

export default function CreatePin() {
  const { t } = useTranslation();
  return (
    <PinFlow
      title={t('profile.createPin')}
      onDone={async (v) => {
        await profileApi.createPin(v.new);
        Alert.alert(t('profile.pinCreated'));
        router.back();
      }}
    />
  );
}

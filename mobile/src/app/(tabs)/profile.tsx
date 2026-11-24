import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signOut } from '@/features/auth/api';
import { useAuth } from '@/stores/auth';
import { colors, font, space } from '@/theme';
import { ListItem, SectionTitle } from '@/ui';

export default function ProfileTab() {
  const { t } = useTranslation();
  const user = useAuth((s) => s.user);
  const logout = () =>
    Alert.alert(t('profile.logout'), t('profile.logoutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('profile.logout'), style: 'destructive', onPress: () => void signOut() },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space.lg }}>
        <View style={styles.head}>
          <Text style={styles.name}>{user?.full_name ?? user?.phone}</Text>
          <Text style={styles.sub}>
            {t('profile.customerCode')}: {user?.customer_code}
          </Text>
        </View>
        <SectionTitle>{t('profile.title').toUpperCase()}</SectionTitle>
        <ListItem icon="person-outline" tint="blue" title={t('profile.info')} onPress={() => router.push('/profile/info')} />
        <ListItem icon="language-outline" tint="teal" title={t('profile.language')} onPress={() => router.push('/profile/language')} />
        <SectionTitle>{t('profile.security').toUpperCase()}</SectionTitle>
        <ListItem icon="lock-closed-outline" tint="orange" title={t('profile.changePassword')} onPress={() => router.push('/profile/change-password')} />
        <ListItem
          icon="keypad-outline"
          tint="purple"
          title={user?.has_pin ? t('profile.changePin') : t('profile.createPin')}
          onPress={() => router.push(user?.has_pin ? '/profile/change-pin' : '/profile/create-pin')}
        />
        <ListItem icon="finger-print-outline" tint="green" title={t('profile.biometric')} onPress={() => router.push('/profile/biometric')} />
        <ListItem icon="shield-checkmark-outline" tint="red" title={t('profile.smartOtp')} onPress={() => router.push('/profile/smart-otp')} />
        <SectionTitle> </SectionTitle>
        <ListItem icon="call-outline" tint="teal" title={t('profile.contact')} onPress={() => router.push('/profile/contact')} />
        <ListItem icon="log-out-outline" tint="red" title={t('profile.logout')} onPress={logout} right={<View />} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', paddingVertical: space.lg },
  name: { fontSize: font.h3, fontWeight: '700', color: colors.text },
  sub: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
});

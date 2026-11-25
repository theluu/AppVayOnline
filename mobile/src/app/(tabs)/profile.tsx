import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Switch } from 'react-native';

import { signOut } from '@/features/auth/api';
import { useBiometric } from '@/features/profile/useBiometric';
import { useAuth } from '@/stores/auth';
import { colors, space } from '@/theme';
import { ListItem, TabPage } from '@/ui';
import { Text } from '@/ui/typography';

function Section({ title }: { title: string }) {
  return <Text style={styles.section}>{title.toUpperCase()}</Text>;
}

export default function ProfileTab() {
  const { t, i18n } = useTranslation();
  const user = useAuth((s) => s.user);
  const bio = useBiometric();
  const logout = () =>
    Alert.alert(t('profile.logout'), t('profile.logoutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('profile.logout'), style: 'destructive', onPress: () => void signOut() },
    ]);
  const row = { flat: true, small: true } as const;

  return (
    <TabPage>
      <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
        <Section title={t('profile.personal')} />
        <ListItem {...row} icon="person" tint="red" title={t('profile.info')} onPress={() => router.push('/profile/info')} />

        <Section title={t('profile.social')} />
        <ListItem {...row} icon="share-social" tint="orange" title={t('profile.share')}
          onPress={() => void Share.share({ message: t('profile.shareMessage') })} />

        <Section title={t('profile.smartOtp')} />
        <ListItem {...row} icon="shield-checkmark" tint="green" title={t('profile.smartOtp')} onPress={() => router.push('/profile/smart-otp')} />
        <ListItem
          {...row}
          icon="keypad"
          tint="green"
          title={user?.has_pin ? t('profile.changePin') : t('profile.createPin')}
          onPress={() => router.push(user?.has_pin ? '/profile/change-pin' : '/profile/create-pin')}
        />
        {user?.has_pin && (
          <ListItem {...row} icon="key" tint="green" title={t('profile.forgotPin')} onPress={() => router.push('/profile/forgot-pin')} />
        )}

        <Section title={t('profile.security')} />
        <ListItem {...row} icon="lock-closed" tint="teal" title={t('profile.changePassword')} onPress={() => router.push('/profile/change-password')} />
        <ListItem
          {...row}
          icon="finger-print"
          tint="orange"
          title={t('profile.biometric')}
          right={<Switch value={bio.on} disabled={bio.busy} onValueChange={bio.toggle} trackColor={{ true: colors.success }} />}
        />

        <Section title={t('profile.support')} />
        <ListItem {...row} icon="document-text" tint="orange" title={t('common.terms')} onPress={() => router.push('/terms')} />
        <ListItem {...row} icon="call" tint="green" title={t('profile.contact')} onPress={() => router.push('/profile/contact')} />
        <ListItem
          {...row}
          icon="language"
          tint="blue"
          title={t('profile.language')}
          onPress={() => router.push('/profile/language')}
          right={
            <Text style={styles.value}>
              {i18n.language === 'en' ? 'English' : 'Tiếng Việt'}{'  '}
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Text>
          }
        />

        <Pressable onPress={logout} style={styles.logout} accessibilityRole="button">
          <Ionicons name="log-out-outline" size={20} color={colors.primary} />
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </ScrollView>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 11, fontWeight: '600', color: colors.text, paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  value: { fontSize: 15, color: colors.text },
  logout: {
    flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.white, paddingHorizontal: space.lg,
    paddingVertical: 14, marginTop: space.lg,
  },
  logoutText: { flex: 1, fontSize: 15, color: colors.primary },
});

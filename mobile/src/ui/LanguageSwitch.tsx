import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from './typography';

import { colors, radius } from '@/theme';

export function LanguageSwitch() {
  const { i18n } = useTranslation();
  const next = i18n.language === 'vi' ? 'en' : 'vi';
  return (
    <Pressable style={styles.btn} onPress={() => i18n.changeLanguage(next)} accessibilityLabel="language">
      <Text style={styles.text}>{i18n.language === 'vi' ? 'VN' : 'EN'}</Text>
      <Ionicons name="caret-down" size={12} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.sm + 2, paddingHorizontal: 12, height: 40,
  },
  text: { fontWeight: '500', color: colors.text },
});

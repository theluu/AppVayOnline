import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { KEYS, secure } from '@/lib/storage';
import { colors, space } from '@/theme';
import { Screen } from '@/ui';
import { Text } from '@/ui/typography';

const LANGS = [
  { code: 'vi', tag: 'VI', vi: 'Tiếng Việt', en: 'Vietnamese' },
  { code: 'en', tag: 'EN', vi: 'Tiếng Anh', en: 'English' },
] as const;

export default function Language() {
  const { t, i18n } = useTranslation();
  const choose = async (code: 'vi' | 'en') => {
    await i18n.changeLanguage(code);
    await secure.set(KEYS.language, code);
    profileApi.patch({ language: code }).catch(() => {
      // giữ lựa chọn cục bộ; đồng bộ lại lần đăng nhập sau
    });
  };
  const ui = i18n.language === 'en' ? 'en' : 'vi';
  return (
    <Screen back title={t('profile.language')} bg={colors.bg} contentStyle={{ padding: 0 }}>
      {LANGS.map((l) => (
        <Pressable key={l.code} onPress={() => choose(l.code)} style={styles.row} accessibilityRole="button">
          <View style={styles.tag}>
            <Text style={styles.tagText}>{l.tag}</Text>
          </View>
          <Text style={styles.label}>{l[ui]}</Text>
          {i18n.language === l.code && <Ionicons name="checkmark" size={22} color={colors.text} />}
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, paddingHorizontal: space.lg,
    paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  tag: { width: 22, height: 22, borderRadius: 4, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  tagText: { fontSize: 9, fontWeight: '700', color: colors.text },
  label: { flex: 1, fontSize: 16, color: colors.text },
});

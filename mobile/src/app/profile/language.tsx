import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { profileApi } from '@/features/profile/api';
import { KEYS, secure } from '@/lib/storage';
import { colors } from '@/theme';
import { ListItem, Screen } from '@/ui';

const LANGS = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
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
  return (
    <Screen back title={t('profile.language')} bg={colors.bg}>
      {LANGS.map((l) => (
        <ListItem
          key={l.code}
          title={l.label}
          onPress={() => choose(l.code)}
          right={i18n.language === l.code ? <Ionicons name="checkmark" size={22} color={colors.primary} /> : <></>}
        />
      ))}
    </Screen>
  );
}

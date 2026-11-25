import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, font, space } from '@/theme';
import { BackButton, H1, Muted, Screen } from '@/ui';
import { Text } from '@/ui/typography';

/** "Điều khoản khi sử dụng SnF" (design: Pre Login / Terms). Placeholder text until SnF supplies the official terms. */
export default function Terms() {
  const { t } = useTranslation();
  return (
    <Screen>
      <BackButton />
      <View style={{ height: space.lg }} />
      <H1>{t('terms.title')}</H1>
      {(['1', '2', '3'] as const).map((n) => (
        <Text key={n}>
          <Text style={styles.h}>{t(`terms.s${n}`)}{'\n'}</Text>
          <Text style={styles.body}>{t(`terms.b${n}`)}{'\n'}</Text>
        </Text>
      ))}
      <Muted style={{ marginTop: space.lg, fontStyle: 'italic' }}>{t('terms.draft')}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 15, fontWeight: '500', color: colors.text, lineHeight: 34 },
  body: { fontSize: font.body - 1, color: colors.textMuted, lineHeight: 24 },
});

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { secure } from '@/lib/storage';
import { colors, font, radius, space } from '@/theme';
import { Button, Illustration, LanguageSwitch, Logo } from '@/ui';

const SLIDES = [
  { image: 'onboarding1', title: 'onboarding.s1Title', body: 'onboarding.s1Body' },
  { image: 'onboarding2', title: 'onboarding.s2Title', body: 'onboarding.s2Body' },
  { image: 'onboarding3', title: 'onboarding.s3Title', body: 'onboarding.s3Body' },
] as const;

export default function Onboarding() {
  const { t } = useTranslation();
  const [i, setI] = useState(0);
  const finish = async () => {
    await secure.set('onboarded', '1');
    router.replace('/prelogin');
  };
  const s = SLIDES[i];
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <Logo />
        <LanguageSwitch />
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Illustration image={s.image} height={260} />
        <Text style={styles.title}>{t(s.title)}</Text>
        <Text style={styles.body}>{t(s.body)}</Text>
      </View>
      <View style={styles.dots}>
        {SLIDES.map((_, k) => (
          <View key={k} style={[styles.dot, k <= i && styles.dotOn]} />
        ))}
      </View>
      {i < SLIDES.length - 1 ? (
        <View style={styles.bottom}>
          <Pressable style={styles.skip} onPress={finish}>
            <Text style={styles.skipText}>{t('common.skip')}</Text>
          </Pressable>
          <Pressable accessibilityLabel="next" style={styles.next} onPress={() => setI(i + 1)}>
            <Ionicons name="chevron-forward" size={22} color={colors.white} />
          </Pressable>
        </View>
      ) : (
        <Button title={t('common.join')} onPress={finish} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white, padding: space.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 34, fontWeight: '600', color: colors.text, marginBottom: space.md },
  body: { fontSize: font.body, color: colors.textMuted, lineHeight: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: space.xl },
  dot: { width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: colors.textMuted },
  dotOn: { backgroundColor: colors.text, borderColor: colors.text },
  bottom: { flexDirection: 'row', justifyContent: 'space-between' },
  skip: {
    height: 48, paddingHorizontal: 16, borderRadius: radius.sm + 2, borderWidth: 1, borderColor: colors.border,
    justifyContent: 'center',
  },
  skipText: { fontWeight: '600', color: colors.text },
  next: {
    width: 48, height: 48, borderRadius: radius.sm + 2, backgroundColor: colors.primary, alignItems: 'center',
    justifyContent: 'center',
  },
});

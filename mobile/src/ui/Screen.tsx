import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, radius, space } from '@/theme';

type Props = {
  title?: string;
  back?: boolean | (() => void);
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  bg?: string;
  contentStyle?: ViewStyle;
};

export function BackButton({ onPress, icon = 'chevron-back' }: { onPress?: () => void; icon?: 'chevron-back' | 'close' }) {
  return (
    <Pressable
      accessibilityLabel="back"
      onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
      style={styles.back}>
      <Ionicons name={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

export function Screen({ title, back, right, children, footer, scroll = true, bg = colors.white, contentStyle }: Props) {
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'bottom']}>
      {(title !== undefined || back) && (
        <View style={styles.header}>
          <View style={styles.side}>{back ? <BackButton onPress={typeof back === 'function' ? back : undefined} /> : null}</View>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
        </View>
      )}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Body
          style={{ flex: 1 }}
          {...(scroll
            ? { contentContainerStyle: [styles.content, contentStyle], keyboardShouldPersistTaps: 'handled' }
            : { style: [{ flex: 1 }, styles.content, contentStyle] })}>
          {children}
        </Body>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  side: { width: 48 },
  title: { flex: 1, textAlign: 'center', fontSize: font.body + 1, fontWeight: '600', color: colors.text },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  content: { padding: space.lg, flexGrow: 1 },
  footer: { padding: space.lg, paddingTop: space.sm, backgroundColor: colors.white },
});

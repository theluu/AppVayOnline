import type { ComponentProps } from 'react';
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type StyleProp,
  type TextStyle,
} from 'react-native';

/** Font families loaded in the root layout (see FONTS). */
const FAMILY = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
} as const;

export function fontFor(weight: TextStyle['fontWeight']): string {
  switch (String(weight ?? '400')) {
    case '500':
      return FAMILY.medium;
    case '600':
      return FAMILY.semibold;
    case '700':
    case 'bold':
      return FAMILY.bold;
    case '800':
    case '900':
      return FAMILY.extrabold;
    default:
      return FAMILY.regular;
  }
}

/**
 * Custom fonts ship one file per weight, and Android ignores fontWeight for them,
 * so the weight is expressed through the family instead.
 */
export function withFont(style: StyleProp<TextStyle>): TextStyle {
  const flat = StyleSheet.flatten(style) ?? {};
  if (flat.fontFamily) return flat;
  const { fontWeight, ...rest } = flat;
  return { ...rest, fontFamily: fontFor(fontWeight) };
}

export function Text({ style, ...props }: ComponentProps<typeof RNText>) {
  return <RNText {...props} style={withFont(style)} />;
}

export function TextInput({ style, ...props }: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput {...props} style={withFont(style)} />;
}

import { Image } from 'react-native';

/** SNF logo, cropped from the design export (Onboarding.docx). Replace with the Figma vector export when available. */
export function Logo() {
  return (
    <Image
      source={require('../../assets/images/design/logo.png')}
      style={{ width: 47, height: 28 }}
      resizeMode="contain"
      accessibilityLabel="SNF"
    />
  );
}

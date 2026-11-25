import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

export default function Qr() {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{t('qr.body')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#5A4A45', alignItems: 'center', justifyContent: 'center', padding: 24 },
  text: { color: '#fff', fontSize: 17, fontWeight: '600', textAlign: 'center', lineHeight: 26 },
});

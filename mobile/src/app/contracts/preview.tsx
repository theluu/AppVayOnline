import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

import { contractApi } from '@/features/contracts/api';
import { colors } from '@/theme';
import { Screen } from '@/ui';

export default function ContractPreview() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: html, isLoading } = useQuery({ queryKey: ['contract', id, 'document'], queryFn: () => contractApi.document(id) });
  return (
    <Screen back title={t('contracts.preview')} scroll={false} contentStyle={{ padding: 0 }}>
      {isLoading || !html ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <WebView
          originWhitelist={['about:*']}
          source={{ html }}
          scalesPageToFit
          setBuiltInZoomControls
          setDisplayZoomControls={false}
          javaScriptEnabled={false}
          style={{ flex: 1 }}
        />
      )}
    </Screen>
  );
}

import '@/i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { bootstrapSession } from '@/features/auth/api';
import { resolveStage } from '@/features/auth/stage';
import { queryClient } from '@/lib/query';
import { useAuth } from '@/stores/auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrated = useAuth((s) => s.hydrated);
  const stage = useAuth((s) => resolveStage(s));

  useEffect(() => {
    bootstrapSession().finally(() => SplashScreen.hideAsync());
  }, []);

  useEffect(() => {
    if (stage === 'auth') queryClient.clear();
  }, [stage]);

  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={stage === 'auth'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'kyc'}>
            <Stack.Screen name="(kyc)" />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'app'}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="loan" />
            <Stack.Screen name="contracts" />
            <Stack.Screen name="loans" />
            <Stack.Screen name="profile" />
          </Stack.Protected>
          <Stack.Screen name="error" options={{ presentation: 'modal' }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

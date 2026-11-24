import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { secure } from '@/lib/storage';
import { useAuth } from '@/stores/auth';

export default function AuthEntry() {
  const remembered = useAuth((s) => s.rememberedPhone);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    secure.get('onboarded').then((v) => setOnboarded(v === '1'));
  }, []);

  if (onboarded === null) return null;
  if (remembered) return <Redirect href="/login" />;
  return <Redirect href={onboarded ? '/prelogin' : '/onboarding'} />;
}

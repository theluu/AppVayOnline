import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { authApi } from '@/features/auth/api';
import { showError } from '@/lib/errors';
import { isEmail, isPhone } from '@/lib/validators';
import { space } from '@/theme';
import { BackButton, Button, Checkbox, H1, LanguageSwitch, Logo, Muted, Screen, TextField } from '@/ui';
import { Text } from '@/ui/typography';

export default function Signup() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const phoneErr = phone.length >= 10 && !isPhone(phone) ? t('signup.phoneInvalid') : null;
  const emailErr = email && !isEmail(email) ? t('signup.emailInvalid') : null;
  const valid = isPhone(phone) && (!email || isEmail(email)) && agree;

  const submit = async () => {
    setLoading(true);
    try {
      const { challenge_id } = await authApi.signupStart(phone, email);
      router.push({ pathname: '/otp', params: { challengeId: challenge_id, phone, flow: 'signup' } });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      footer={
        <>
          <Checkbox checked={agree} onChange={setAgree}>
            {t('common.agree')}{' '}
            <Text style={{ textDecorationLine: 'underline', fontWeight: '500' }} onPress={() => router.push('/terms')}>
              {t('common.terms')}
            </Text>
          </Checkbox>
          <Button title={t('common.continue')} disabled={!valid} loading={loading} onPress={submit} />
        </>
      }>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg }}>
        <BackButton />
        <Logo />
        <LanguageSwitch />
      </View>
      <H1>{t('signup.title')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('signup.subtitle')}</Muted>
      <TextField label={t('signup.phone')} icon="phone-portrait-outline" keyboardType="number-pad" maxLength={10}
        value={phone} onChangeText={setPhone} error={phoneErr} testID="phone" />
      <TextField label={t('signup.email')} icon="mail-outline" keyboardType="email-address" autoCapitalize="none"
        value={email} onChangeText={setEmail} error={emailErr} />
    </Screen>
  );
}

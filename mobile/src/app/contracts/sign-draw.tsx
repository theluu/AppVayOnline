import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import SignatureScreen, { type SignatureViewRef } from 'react-native-signature-canvas';

import { contractApi } from '@/features/contracts/api';
import { stripDataUrl, useSigning } from '@/features/contracts/signing';
import { showError } from '@/lib/errors';
import { colors, radius, space } from '@/theme';
import { Button, H1, Muted, Screen } from '@/ui';

const WEB_STYLE = `.m-signature-pad--footer {display:none;margin:0} .m-signature-pad {box-shadow:none;border:none}
body,html {height:100%;margin:0}`;

export default function SignDraw() {
  const { t } = useTranslation();
  const ref = useRef<SignatureViewRef>(null);
  const [busy, setBusy] = useState(false);
  const [hasInk, setHasInk] = useState(false);

  const onOK = async (dataUrl: string) => {
    const { contractId, faceB64 } = useSigning.getState();
    if (!contractId || !faceB64) return router.dismissTo('/contracts');
    setBusy(true);
    try {
      const r = await contractApi.signStart(contractId, stripDataUrl(dataUrl), faceB64);
      useSigning.getState().set({ method: r.method, challengeId: r.challenge_id });
      router.push('/contracts/sign-otp');
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={t('contracts.sign')}
      scroll={false}
      footer={
        <View style={{ gap: 12 }}>
          <Button title={t('common.continue')} disabled={!hasInk} loading={busy} onPress={() => ref.current?.readSignature()} />
          <Button
            title={t('contracts.clear')}
            variant="outline"
            onPress={() => {
              ref.current?.clearSignature();
              setHasInk(false);
            }}
          />
        </View>
      }>
      <H1>{t('contracts.drawTitle')}</H1>
      <Muted>{t('contracts.drawHint')}</Muted>
      <View style={styles.pad}>
        <SignatureScreen
          ref={ref}
          onOK={onOK}
          onBegin={() => setHasInk(true)}
          onEmpty={() => setHasInk(false)}
          webStyle={WEB_STYLE}
          imageType="image/png"
          autoClear={false}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: {
    flex: 1, marginTop: space.lg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, overflow: 'hidden',
    minHeight: 260,
  },
});

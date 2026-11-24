import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import SignatureScreen, { type SignatureViewRef } from 'react-native-signature-canvas';

import { contractApi, useContract } from '@/features/contracts/api';
import { stripDataUrl, useSigning } from '@/features/contracts/signing';
import { showError } from '@/lib/errors';
import { colors, font, radius, space } from '@/theme';
import { Button, Screen } from '@/ui';
import { Text } from '@/ui/typography';

const WEB_STYLE = `.m-signature-pad--footer {display:none;margin:0} .m-signature-pad {box-shadow:none;border:none}
body,html {height:100%;margin:0}`;

export default function SignDraw() {
  const { t } = useTranslation();
  const ref = useRef<SignatureViewRef>(null);
  const [busy, setBusy] = useState(false);
  const [hasInk, setHasInk] = useState(false);
  const code = useContract(useSigning((s) => s.contractId) ?? '').data?.code;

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
      title={code ? t('contracts.signTitle', { code }) : t('contracts.sign')}
      scroll={false}
      footer={<Button title={t('common.continue')} disabled={!hasInk} loading={busy} onPress={() => ref.current?.readSignature()} />}>
      <Text style={styles.label}>{t('contracts.signDoc')}</Text>
      <View style={styles.pad}>
        {!hasInk && (
          <View pointerEvents="none" style={styles.placeholder}>
            <Text style={styles.placeholderText}>{t('contracts.signHere')}</Text>
          </View>
        )}
        {hasInk && (
          <Pressable
            style={styles.clear}
            onPress={() => {
              ref.current?.clearSignature();
              setHasInk(false);
            }}>
            <Text style={styles.clearText}>{t('contracts.clear').toUpperCase()}</Text>
          </Pressable>
        )}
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
  label: { fontSize: font.body, fontWeight: '600', color: colors.text },
  pad: {
    flex: 1, marginTop: space.md, borderWidth: 1, borderStyle: 'dashed', borderColor: '#C9CDD6', borderRadius: radius.md,
    overflow: 'hidden', minHeight: 260, backgroundColor: '#FBFBFD',
  },
  placeholder: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  placeholderText: { color: colors.textMuted, fontSize: 15 },
  clear: {
    position: 'absolute', top: 8, right: 8, zIndex: 2, backgroundColor: '#E3E6EC', borderRadius: 6, paddingHorizontal: 10,
    paddingVertical: 8,
  },
  clearText: { fontSize: 11, fontWeight: '600', color: colors.text },
});

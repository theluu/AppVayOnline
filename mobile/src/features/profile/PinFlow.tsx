import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/lib/errors';
import { colors, font, space } from '@/theme';
import { Button, CodeInput, Screen } from '@/ui';
import { Text } from '@/ui/typography';

import { pinStepError } from './pin';

type Step = 'old' | 'new' | 'confirm';
const PROMPT: Record<Step, string> = { old: 'profile.oldPin2', new: 'profile.newPin', confirm: 'profile.confirmPin' };
const LABEL: Record<Step, string> = { old: 'profile.pinOldLabel', new: 'profile.pinNewLabel', confirm: 'profile.pinConfirmLabel' };

/** Step dots at the top of the PIN screens (design: PIN Change). */
function StepDots({ count, current }: { count: number; current: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: count }).map((_, k) => (
        <View key={k} style={styles.dotRow}>
          {k > 0 && <View style={styles.dash} />}
          <View style={[styles.ring, k === current && styles.ringOn]}>
            <View style={[styles.dot, k === current && styles.dotOn]} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** PIN entry step by step (old → new → confirm); calls onDone once all are valid. */
export function PinFlow({
  title, withOld, onDone, footerExtra,
}: {
  title: string; withOld?: boolean; onDone: (v: { old: string; new: string }) => Promise<void>; footerExtra?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const steps: Step[] = withOld ? ['old', 'new', 'confirm'] : ['new', 'confirm'];
  const [i, setI] = useState(0);
  const [vals, setVals] = useState<Record<Step, string>>({ old: '', new: '', confirm: '' });
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const step = steps[i];

  const next = async () => {
    const all = { ...vals, [step]: code };
    setVals(all);
    setCode('');
    if (i < steps.length - 1) return setI(i + 1);
    const err = pinStepError(all.new, all.confirm);
    if (err) {
      setError(t(err));
      setI(steps.indexOf('new'));
      return;
    }
    setBusy(true);
    try {
      await onDone({ old: all.old, new: all.new });
    } catch (e) {
      setError(errorMessage(e));
      setI(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={title}
      contentStyle={{ padding: 0 }}
      footer={
        <>
          {footerExtra}
          <Button title={t('common.continue')} disabled={code.length !== 6} loading={busy} onPress={next} />
        </>
      }>
      <View style={styles.top}>
        <StepDots count={steps.length} current={i} />
        <Text style={styles.prompt}>{t(PROMPT[step])}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.label}>{t(LABEL[step])}</Text>
        <CodeInput key={step} value={code} onChange={(v) => { setError(null); setCode(v); }} secure center error={!!error}
          testID={`pin-${step}`} />
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingVertical: space.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  dots: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  dotRow: { flexDirection: 'row', alignItems: 'center' },
  dash: { width: 10, height: 1, backgroundColor: colors.border },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  ringOn: { borderColor: '#F6B3AE' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text },
  dotOn: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  prompt: { fontSize: font.body, color: colors.text },
  body: { padding: space.lg, alignItems: 'stretch' },
  label: { textAlign: 'center', fontSize: font.tiny, fontWeight: '500', color: colors.text, marginBottom: space.sm },
  error: { color: colors.primary, marginTop: space.md, textAlign: 'center' },
});

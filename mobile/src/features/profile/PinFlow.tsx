import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from '@/ui/typography';

import { errorMessage } from '@/lib/errors';
import { colors, space } from '@/theme';
import { CodeInput, H1, Muted, Screen } from '@/ui';

import { pinStepError } from './pin';

type Step = 'old' | 'new' | 'confirm';
const LABEL: Record<Step, string> = { old: 'profile.oldPin', new: 'profile.newPin', confirm: 'profile.confirmPin' };

/** Nhập PIN theo từng bước (PIN cũ → PIN mới → nhập lại); gọi onDone khi đủ và hợp lệ. */
export function PinFlow({
  title, withOld, onDone,
}: { title: string; withOld?: boolean; onDone: (v: { old: string; new: string }) => Promise<void> }) {
  const { t } = useTranslation();
  const steps: Step[] = withOld ? ['old', 'new', 'confirm'] : ['new', 'confirm'];
  const [i, setI] = useState(0);
  const [vals, setVals] = useState<Record<Step, string>>({ old: '', new: '', confirm: '' });
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const step = steps[i];

  const onChange = async (v: string) => {
    setError(null);
    setCode(v);
    if (v.length !== 6) return;
    const next = { ...vals, [step]: v };
    setVals(next);
    setCode('');
    if (i < steps.length - 1) return setI(i + 1);
    const err = pinStepError(next.new, next.confirm);
    if (err) {
      setError(t(err));
      setI(steps.indexOf('new'));
      return;
    }
    try {
      await onDone({ old: next.old, new: next.new });
    } catch (e) {
      setError(errorMessage(e));
      setI(0);
    }
  };

  return (
    <Screen back title={title}>
      <H1>{t(LABEL[step])}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('profile.pinInvalid')}</Muted>
      <CodeInput key={step} value={code} onChange={onChange} secure error={!!error} testID={`pin-${step}`} />
      {!!error && <Text style={{ color: colors.primary, marginTop: space.md }}>{error}</Text>}
    </Screen>
  );
}

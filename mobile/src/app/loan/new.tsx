import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/typography';

import { fetchQuote, useProducts } from '@/features/loans/api';
import { firstPaymentDate } from '@/features/loans/dates';
import { useLoanDraft } from '@/features/loans/draft';
import { PaymentDayPicker } from '@/features/loans/PaymentDayPicker';
import { PRODUCT_ICON } from '@/features/loans/productIcon';
import { Steps } from '@/features/loans/Steps';
import type { Quote } from '@/features/loans/types';
import { showError } from '@/lib/errors';
import { amountInWordsVi, formatDate, formatNumber, formatVnd, parseNumber } from '@/lib/format';
import { termToMonths } from '@/lib/validators';
import { colors, font, radius, space } from '@/theme';
import { Button, Field, ICON_BG as TINT, Screen, TextField } from '@/ui';

export default function LoanInfo() {
  const { t, i18n } = useTranslation();
  const d = useLoanDraft();
  const product = useProducts().data?.find((p) => p.id === d.productId);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [amountWidth, setAmountWidth] = useState(120);
  if (!product) return null;

  const months = termToMonths(d.termValue, d.termUnit);
  const amountErr =
    d.amount < product.min_amount || d.amount > product.max_amount
      ? t('loan.amountRange', { min: formatVnd(product.min_amount), max: formatVnd(product.max_amount) })
      : null;
  const termErr = months > product.max_term_months ? t('loan.termMax', { max: product.max_term_months }) : null;
  const valid = !amountErr && !termErr && months > 0;

  const calc = async () => {
    setQuoting(true);
    try {
      setQuote(await fetchQuote({ product_id: product.id, amount: d.amount, term_months: months, payment_day: d.paymentDay }));
    } catch (e) {
      showError(e);
    } finally {
      setQuoting(false);
    }
  };
  const update = (p: Partial<typeof d>) => {
    setQuote(null);
    d.set(p);
  };

  return (
    <Screen
      back
      title={t('loan.title')}
      bg={colors.bg}
      contentStyle={{ paddingHorizontal: 0, paddingTop: 0 }}
      footer={<Button title={t('common.continue')} disabled={!valid} onPress={() => router.push('/loan/complete')} />}>
      <Steps step={1} />
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.type')}</Text>
        <Pressable onPress={() => router.back()} style={styles.productRow}>
          <View style={[styles.productIcon, { backgroundColor: TINT[PRODUCT_ICON[product.icon]?.tint ?? 'red'] }]}>
            <Ionicons name={PRODUCT_ICON[product.icon]?.icon ?? 'cash'} size={13} color={colors.white} />
          </View>
          <Text style={[styles.value, { flex: 1 }]}>{i18n.language === 'en' ? product.name_en : product.name}</Text>
          <Ionicons name="caret-down" size={14} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.amount', { min: formatVnd(product.min_amount) })}</Text>
        <View style={styles.amountRow}>
          {/* Hidden copy measures the number so "đ" sits right after it, as in the design. */}
          <Text style={[styles.amount, styles.measure]} onLayout={(e) => setAmountWidth(e.nativeEvent.layout.width)}>
            {formatNumber(d.amount) || '0'}
          </Text>
          <TextInput
            testID="amount"
            value={formatNumber(d.amount)}
            onChangeText={(s) => update({ amount: parseNumber(s) })}
            keyboardType="number-pad"
            style={[styles.amount, { width: amountWidth + 6 }]}
          />
          <Text style={styles.currency}>đ</Text>
        </View>
        <Text style={styles.words}>{amountInWordsVi(d.amount)}</Text>
        {!!amountErr && <Text style={styles.err}>{amountErr}</Text>}
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.term')}</Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <View style={styles.stepper}>
            <Pressable accessibilityLabel="minus" onPress={() => update({ termValue: Math.max(1, d.termValue - 1) })}>
              <Ionicons name="remove" size={22} color={colors.text} />
            </Pressable>
            <Text style={styles.stepVal}>{d.termValue}</Text>
            <Pressable accessibilityLabel="plus" onPress={() => update({ termValue: d.termValue + 1 })}>
              <Ionicons name="add" size={22} color={colors.text} />
            </Pressable>
          </View>
          {(['month', 'year'] as const).map((u) => (
            <Pressable key={u} onPress={() => update({ termUnit: u })} style={[styles.unit, d.termUnit === u && styles.unitOn]}>
              <Text style={[styles.unitText, d.termUnit === u && { color: colors.white }]}>{t(`common.${u}`)}</Text>
            </Pressable>
          ))}
        </View>
        {!!termErr && <Text style={styles.err}>{termErr}</Text>}
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>{t('loan.payDay')}</Text>
        <PaymentDayPicker value={d.paymentDay} onChange={(day) => update({ paymentDay: day })} />
        <Text style={styles.note}>
          {t('loan.payDayNote', { day: d.paymentDay, date: formatDate(firstPaymentDate(new Date(), d.paymentDay)) })}
        </Text>
        <Pressable onPress={calc} disabled={!valid || quoting} style={{ marginTop: space.md }}>
          <Text style={styles.link}>→ {t('loan.calc')}</Text>
        </Pressable>
        {quote && (
          <View style={styles.quote}>
            <Field label={t('loan.monthly')} value={formatVnd(quote.monthly_payment)} />
            <Field label={t('loan.total')} value={formatVnd(quote.total_payment)} />
            <Field label={t('loan.interest')} value={formatVnd(quote.total_interest)} />
            <Field label={t('loan.rate')} value={`${(Number(product.monthly_rate) * 100).toFixed(2)}%${t('loan.perMonth')}`} />
          </View>
        )}
        <Pressable onPress={() => router.push('/loan/sample')} style={{ marginTop: space.md }}>
          <Text style={styles.link}>→ {t('loan.sample')}</Text>
        </Pressable>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>
          {t('loan.staff')} <Text style={{ color: colors.textMuted }}>{t('loan.optional')}</Text>
        </Text>
        <TextField label={t('loan.staff')} value={d.staffCode} onChangeText={(s) => d.set({ staffCode: s })} autoCapitalize="characters" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: colors.white, padding: space.lg, marginBottom: 1 },
  label: { fontSize: font.body, color: colors.text, marginBottom: space.md },
  value: { fontSize: font.body, fontWeight: '600', color: colors.text },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  productIcon: { width: 20, height: 20, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  measure: { position: 'absolute', opacity: 0, left: 0 },
  amountRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  amount: { fontSize: 36, color: colors.text, textAlign: 'right', padding: 0 },
  currency: { fontSize: 36, color: colors.primary, marginLeft: 2 },
  words: { textAlign: 'center', color: colors.textMuted, fontSize: font.tiny },
  err: { color: colors.primary, fontSize: font.tiny, marginTop: 6, textAlign: 'center' },
  stepper: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1,
    borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 16, height: 52,
  },
  stepVal: { fontSize: font.h3, color: colors.text },
  unit: {
    width: 72, height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center',
    justifyContent: 'center',
  },
  unitOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  unitText: { color: colors.textMuted, fontWeight: '600' },
  note: { color: colors.textMuted, marginTop: space.sm },
  link: { color: colors.text, fontWeight: '600' },
  quote: { marginTop: space.md, padding: space.md, backgroundColor: colors.bg, borderRadius: radius.md },
});

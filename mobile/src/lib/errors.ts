import { Alert } from 'react-native';

import i18n from '@/i18n';

import { ApiError } from './api';

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === 'NETWORK_ERROR') return i18n.t('errors.NETWORK_ERROR');
    return e.message;
  }
  return i18n.t('errors.generic');
}

export function showError(e: unknown) {
  Alert.alert(i18n.t('common.errorTitle'), errorMessage(e));
}

import type { Ionicons } from '@expo/vector-icons';

export const PRODUCT_ICON: Record<string, { icon: keyof typeof Ionicons.glyphMap; tint: 'teal' | 'blue' | 'green' | 'red' | 'purple' }> = {
  student: { icon: 'school', tint: 'teal' },
  worker: { icon: 'briefcase', tint: 'blue' },
  driver: { icon: 'car', tint: 'green' },
  household: { icon: 'storefront', tint: 'red' },
  enterprise: { icon: 'business', tint: 'purple' },
};

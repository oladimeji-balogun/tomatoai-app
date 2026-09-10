// colour tokens for the tomatoai design system
export const colors = {
  primary: '#15803D',
  accent: '#F59E0B',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  subtext: '#6B7280',
  error: '#DC2626',
  warning: '#D97706',
  success: '#16A34A',
  highConfidence: '#16A34A',
  medConfidence: '#D97706',
  lowConfidence: '#DC2626',
  severityHigh: '#DC2626',
  severityMedium: '#D97706',
  severityLow: '#16A34A',
  severityNone: '#52B788',
} as const;

export type ColorToken = keyof typeof colors;

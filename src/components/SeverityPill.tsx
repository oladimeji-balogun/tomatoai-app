import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';

import {colors} from '../theme/colors';

type Severity = 'High' | 'Medium' | 'Low' | 'None';

interface SeverityPillProps {
  severity: Severity;
}

// maps severity level to the corresponding colour token
function getSeverityColor(severity: Severity): string {
  switch (severity) {
    case 'High':
      return colors.severityHigh;
    case 'Medium':
      return colors.severityMedium;
    case 'Low':
      return colors.severityLow;
    case 'None':
      return colors.severityNone;
  }
}

// maps severity level to the i18n key suffix
function getSeverityI18nKey(severity: Severity): string {
  return `severity.${severity.toLowerCase()}`;
}

export const SeverityPill: React.FC<SeverityPillProps> = ({severity}) => {
  const {t} = useTranslation();
  const backgroundColor = getSeverityColor(severity);
  const label = t(getSeverityI18nKey(severity));

  return (
    <View
      style={[styles.container, {backgroundColor}]}
      accessibilityRole="text"
      accessibilityLabel={label}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '600',
  },
});

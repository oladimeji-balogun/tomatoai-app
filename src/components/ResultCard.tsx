// displays the diagnosis result: disease name, confidence badge,
// severity pill, and localised description

import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors} from '../theme/colors';
import {ConfidenceBadge} from './ConfidenceBadge';
import {SeverityPill} from './SeverityPill';
import {type TreatmentEntry} from '../services/treatmentService';

interface ResultCardProps {
  confidence: number;
  treatmentEntry: TreatmentEntry;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  confidence,
  treatmentEntry,
}) => {
  return (
    <View style={styles.container} accessibilityRole="summary">
      <Text style={styles.diseaseName}>{treatmentEntry.name}</Text>
      <View style={styles.badgeRow}>
        <ConfidenceBadge confidence={confidence} />
        <SeverityPill severity={treatmentEntry.severity} />
      </View>
      <Text style={styles.description}>{treatmentEntry.description}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  diseaseName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.subtext,
  },
});

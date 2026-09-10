import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors} from '../theme/colors';

interface ConfidenceBadgeProps {
  confidence: number;
}

// determines the badge colour based on confidence thresholds
function getConfidenceColor(confidence: number): string {
  if (confidence > 0.85) {
    return colors.highConfidence;
  }
  if (confidence >= 0.65) {
    return colors.medConfidence;
  }
  return colors.lowConfidence;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  confidence,
}) => {
  const backgroundColor = getConfidenceColor(confidence);
  const percentage = Math.round(confidence * 100);

  return (
    <View
      style={[styles.container, {backgroundColor}]}
      accessibilityRole="text"
      accessibilityLabel={`Confidence: ${percentage} percent`}>
      <Text style={styles.text}>{percentage}%</Text>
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
    fontSize: 14,
    fontWeight: '600',
  },
});

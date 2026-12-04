import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors} from '../theme/colors';

interface ConfidenceBadgeProps {
  confidence: number;
}

// below this, the result screen warns that the diagnosis may be wrong.
// on field photos (not the plain-background lab images the model was trained
// on) wrong answers commonly score 0.6-0.8, so the old 0.65 cut-off missed them.
export const RELIABLE_CONFIDENCE = 0.85;

// determines the badge colour based on confidence thresholds
function getConfidenceColor(confidence: number): string {
  if (confidence > RELIABLE_CONFIDENCE) {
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

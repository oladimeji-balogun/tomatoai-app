import React, {useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useTranslation} from 'react-i18next';

import {colors} from '../theme/colors';

interface TreatmentGuideProps {
  steps: string[];
  localProducts: string[];
}

// number of steps visible in collapsed state
const COLLAPSED_STEP_COUNT = 2;

export const TreatmentGuide: React.FC<TreatmentGuideProps> = ({
  steps,
  localProducts,
}) => {
  const {t} = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const canExpand = steps.length > COLLAPSED_STEP_COUNT;
  const visibleSteps = expanded ? steps : steps.slice(0, COLLAPSED_STEP_COUNT);

  return (
    <View style={styles.container} accessibilityRole="summary">
      <Text style={styles.sectionTitle}>{t('result.treatmentTitle')}</Text>

      {visibleSteps.map((step, index) => (
        <View key={index} style={styles.stepRow}>
          <Text style={styles.stepNumber}>{index + 1}.</Text>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      {canExpand && (
        <TouchableOpacity
          onPress={() => setExpanded(prev => !prev)}
          style={styles.toggleButton}
          accessibilityRole="button"
          accessibilityLabel={
            expanded ? t('treatment.showLess') : t('treatment.moreInfo')
          }>
          <Text style={styles.toggleText}>
            {expanded ? t('treatment.showLess') : t('treatment.moreInfo')}
          </Text>
        </TouchableOpacity>
      )}

      {localProducts.length > 0 && (
        <View style={styles.productsSection}>
          <Text style={styles.productsTitle}>
            {t('treatment.localProducts')}
          </Text>
          {localProducts.map((product, index) => (
            <View key={index} style={styles.productRow}>
              <View style={styles.bullet} />
              <Text style={styles.productText}>{product}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    width: 24,
  },
  stepText: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
    lineHeight: 20,
  },
  toggleButton: {
    marginTop: 8,
    paddingVertical: 6,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  productsSection: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  productsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: 10,
  },
  productText: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
});

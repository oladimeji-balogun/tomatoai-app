// result screen - displays diagnosis result, treatment guidance, and scan again action

import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {StackScreenProps} from '@react-navigation/stack';

import {colors} from '../theme/colors';
import {RELIABLE_CONFIDENCE} from '../components/ConfidenceBadge';
import {ResultCard} from '../components/ResultCard';
import {TreatmentGuide} from '../components/TreatmentGuide';
import {treatmentService} from '../services/treatmentService';
import {useLanguage} from '../hooks/useLanguage';
import type {RootStackParamList} from '../navigation/AppNavigator';

type ResultScreenProps = StackScreenProps<RootStackParamList, 'Result'>;

export function ResultScreen({
  route,
  navigation,
}: ResultScreenProps): React.JSX.Element {
  const {t} = useTranslation();
  const {language} = useLanguage();
  const {imageUri, diagnosis} = route.params;

  const treatmentEntry = treatmentService.lookup(
    diagnosis.diseaseKey,
    language,
  );

  const handleScanAgain = (): void => {
    navigation.navigate('Home');
  };

  const handleBack = (): void => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Text style={styles.backArrow}>{'<'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Image
          source={{uri: imageUri}}
          style={styles.thumbnail}
          resizeMode="cover"
          accessibilityLabel="Analysed leaf image"
        />

        {diagnosis.confidence <= RELIABLE_CONFIDENCE && (
          <View style={styles.unsureBox} accessibilityRole="alert">
            <Text style={styles.unsureTitle}>{t('result.unsureTitle')}</Text>
            <Text style={styles.unsureText}>{t('result.unsureText')}</Text>
          </View>
        )}

        <View style={styles.cardSection}>
          <ResultCard
            confidence={diagnosis.confidence}
            treatmentEntry={treatmentEntry}
          />
        </View>

        <View style={styles.treatmentSection}>
          <TreatmentGuide
            steps={treatmentEntry.treatment}
            localProducts={treatmentEntry.localProducts}
          />
        </View>

        <TouchableOpacity
          style={styles.scanAgainButton}
          onPress={handleScanAgain}
          accessibilityRole="button"
          accessibilityLabel={t('result.scanAgain')}>
          <Text style={styles.scanAgainText}>{t('result.scanAgain')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  backArrow: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  thumbnail: {
    width: 120,
    height: 120,
    borderRadius: 12,
    marginTop: 16,
    alignSelf: 'center',
  },
  unsureBox: {
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.warning,
    backgroundColor: colors.surface,
  },
  unsureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.warning,
  },
  unsureText: {
    fontSize: 13,
    color: colors.text,
    marginTop: 4,
    lineHeight: 19,
  },
  cardSection: {
    marginTop: 20,
  },
  treatmentSection: {
    marginTop: 16,
  },
  scanAgainButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  scanAgainText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});

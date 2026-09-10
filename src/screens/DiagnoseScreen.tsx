// diagnose screen - image preview, analyse button, loading overlay, error display

import React, {useState, useCallback} from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {StackScreenProps} from '@react-navigation/stack';

import {inferenceService} from '../services/inferenceService';
import {colors} from '../theme/colors';
import type {RootStackParamList} from '../navigation/AppNavigator';

type DiagnoseScreenProps = StackScreenProps<RootStackParamList, 'Diagnose'>;

export function DiagnoseScreen({
  route,
  navigation,
}: DiagnoseScreenProps): React.JSX.Element {
  const {t} = useTranslation();
  const {imageUri} = route.params;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyse = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const diagnosis = await inferenceService.diagnose(imageUri);
      navigation.navigate('Result', {imageUri, diagnosis});
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('diagnose.error');
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [imageUri, navigation, t]);

  const handleRetake = useCallback(() => {
    navigation.navigate('Home');
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleRetake}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Text style={styles.backArrow}>{'<'}</Text>
        </TouchableOpacity>
      </View>

      <Image
        source={{uri: imageUri}}
        style={styles.imagePreview}
        resizeMode="cover"
        accessibilityLabel="Selected leaf image"
      />

      {error !== null && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.buttonDisabled]}
          onPress={handleAnalyse}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel={t('diagnose.analyseLeaf')}>
          <Text style={styles.primaryButtonText}>
            {t('diagnose.analyseLeaf')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleRetake}
          accessibilityRole="button"
          accessibilityLabel={t('diagnose.retake')}>
          <Text style={styles.secondaryButtonText}>{t('diagnose.retake')}</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('diagnose.analysing')}</Text>
        </View>
      )}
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
  imagePreview: {
    width: '100%',
    aspectRatio: 1,
    marginTop: 16,
  },
  errorText: {
    fontSize: 13,
    color: colors.error,
    marginTop: 16,
    marginHorizontal: 24,
    textAlign: 'center',
    lineHeight: 18,
  },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
  },
});

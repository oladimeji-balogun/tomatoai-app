// home screen - entry point where the user selects an image source

import React, {useState, useCallback} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Alert, PermissionsAndroid, Platform} from 'react-native';
import {useTranslation} from 'react-i18next';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import type {StackNavigationProp} from '@react-navigation/stack';
import {useNavigation} from '@react-navigation/native';
import Svg, {Path, Circle} from 'react-native-svg';

import {LanguageToggle} from '../components/LanguageToggle';
import {colors} from '../theme/colors';
import type {RootStackParamList} from '../navigation/AppNavigator';

type HomeNavProp = StackNavigationProp<RootStackParamList, 'Home'>;

// simple tomato leaf svg icon rendered inline
function TomatoLeafIcon(): React.JSX.Element {
  return (
    <Svg
      width={80}
      height={80}
      viewBox="0 0 64 64"
      accessibilityLabel="Tomato leaf icon">
      <Circle cx="32" cy="32" r="28" fill={colors.primary} opacity={0.15} />
      <Path
        d="M32 12c-4 0-8 2-10 5-3 4-4 9-3 14 1 5 4 10 8 13 2 2 4 3 5 3s3-1 5-3c4-3 7-8 8-13 1-5 0-10-3-14-2-3-6-5-10-5z"
        fill={colors.primary}
      />
      <Path
        d="M32 16v24"
        stroke={colors.surface}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <Path
        d="M32 22l-5 4M32 28l-4 3M32 22l5 4M32 28l4 3"
        stroke={colors.surface}
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function HomeScreen(): React.JSX.Element {
  const {t} = useTranslation();
  const navigation = useNavigation<HomeNavProp>();
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const handleTakePhoto = useCallback(async () => {
    setPermissionError(null);

    // on android 13+, image-picker handles camera permissions internally.
    // on older versions we request explicitly.
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        setPermissionError(t('home.cameraPermissionDenied'));
        return;
      }
    }

    const result = await launchCamera({mediaType: 'photo', quality: 1});

    if (result.didCancel) {
      return;
    }

    if (result.errorCode) {
      setPermissionError(t('home.cameraPermissionDenied'));
      return;
    }

    const uri = result.assets?.[0]?.uri;
    if (uri) {
      navigation.navigate('Diagnose', {imageUri: uri});
    }
  }, [navigation, t]);

  const handleUploadGallery = useCallback(async () => {
    setPermissionError(null);

    const result = await launchImageLibrary({mediaType: 'photo', quality: 1});

    if (result.didCancel) {
      return;
    }

    if (result.errorCode) {
      Alert.alert('Error', result.errorMessage ?? 'Could not open gallery');
      return;
    }

    const uri = result.assets?.[0]?.uri;
    if (uri) {
      navigation.navigate('Diagnose', {imageUri: uri});
    }
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.spacer} />
        <LanguageToggle />
      </View>

      <View style={styles.content}>
        <TomatoLeafIcon />

        <Text style={styles.title}>{t('home.title')}</Text>
        <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
        <Text style={styles.description}>{t('home.description')}</Text>
        <Text style={styles.photoTip}>{t('home.photoTip')}</Text>

        {permissionError !== null && (
          <Text style={styles.errorText}>{permissionError}</Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleTakePhoto}
          accessibilityRole="button"
          accessibilityLabel={t('home.takePhoto')}>
          <Text style={styles.primaryButtonText}>{t('home.takePhoto')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleUploadGallery}
          accessibilityRole="button"
          accessibilityLabel={t('home.uploadGallery')}>
          <Text style={styles.secondaryButtonText}>
            {t('home.uploadGallery')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginTop: 4,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: colors.subtext,
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
  photoTip: {
    fontSize: 13,
    color: colors.text,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 19,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 13,
    color: colors.error,
    marginTop: 16,
    textAlign: 'center',
    lineHeight: 18,
  },
  actions: {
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
});

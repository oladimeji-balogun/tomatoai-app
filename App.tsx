// app entry point - initialises model and i18n before rendering navigator,
// shows splash while loading, surfaces errors if init fails

import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {AppNavigator} from './src/navigation/AppNavigator';
import {inferenceService} from './src/services/inferenceService';
import {initI18n} from './src/i18n';
import {colors} from './src/theme/colors';

type AppState = 'loading' | 'ready' | 'error';

function App(): React.JSX.Element {
  const [appState, setAppState] = useState<AppState>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    let disposed = false;

    async function bootstrap(): Promise<void> {
      try {
        await Promise.all([initI18n(), inferenceService.initialize()]);
        if (!disposed) {
          setAppState('ready');
        }
      } catch (error: unknown) {
        if (!disposed) {
          const message =
            error instanceof Error
              ? error.message
              : 'failed to initialise the application';
          setErrorMessage(message);
          setAppState('error');
        }
      }
    }

    bootstrap();

    return () => {
      disposed = true;
      inferenceService.dispose();
    };
  }, []);

  if (appState === 'loading') {
    return (
      <View style={styles.splashContainer}>
        <Text style={styles.splashIcon}>&#127813;</Text>
        <Text style={styles.splashTitle}>TomatoAI</Text>
      </View>
    );
  }

  if (appState === 'error') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>{errorMessage}</Text>
      </View>
    );
  }

  return <AppNavigator />;
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.error,
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.subtext,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default App;

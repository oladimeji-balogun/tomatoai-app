import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import {colors} from '../theme/colors';
import {useLanguage} from '../hooks/useLanguage';
import {setLanguage, SupportedLanguage} from '../i18n';

// two-segment toggle that lets the user switch between english and yoruba
export const LanguageToggle: React.FC = () => {
  const {language} = useLanguage();

  function handlePress(selected: SupportedLanguage): void {
    if (selected !== language) {
      setLanguage(selected);
    }
  }

  return (
    <View style={styles.container} accessibilityRole="radiogroup">
      <TouchableOpacity
        style={[
          styles.segment,
          language === 'en' ? styles.activeSegment : styles.inactiveSegment,
        ]}
        onPress={() => handlePress('en')}
        accessibilityRole="radio"
        accessibilityState={{selected: language === 'en'}}
        accessibilityLabel="English">
        <Text
          style={[
            styles.segmentText,
            language === 'en' ? styles.activeText : styles.inactiveText,
          ]}>
          EN
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.segment,
          language === 'yo' ? styles.activeSegment : styles.inactiveSegment,
        ]}
        onPress={() => handlePress('yo')}
        accessibilityRole="radio"
        accessibilityState={{selected: language === 'yo'}}
        accessibilityLabel="Yoruba">
        <Text
          style={[
            styles.segmentText,
            language === 'yo' ? styles.activeText : styles.inactiveText,
          ]}>
          YO
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSegment: {
    backgroundColor: colors.primary,
  },
  inactiveSegment: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
  },
  activeText: {
    color: colors.surface,
  },
  inactiveText: {
    color: colors.subtext,
  },
});

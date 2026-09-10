# Implementation Tasks

## Task 1: Project foundation

- [x] 1.1 Scaffold React Native 0.74 bare workflow project at `mobile-app/`
- [x] 1.2 Install all dependencies (react-native-fast-tflite, react-native-vision-camera, react-native-image-picker, i18next, react-i18next, @react-navigation/native, @react-navigation/stack, react-native-screens, react-native-safe-area-context, @react-native-async-storage/async-storage, @bam.tech/react-native-image-resizer, react-native-fs, react-native-svg)
- [x] 1.3 Create `src/theme/colors.ts` with all colour tokens
- [x] 1.4 Configure `metro.config.js` to include `.tflite` in `assetExts`
- [x] 1.5 Update `android/app/build.gradle` to set `minSdkVersion 26`
- [x] 1.6 Update `android/app/src/main/AndroidManifest.xml` - add CAMERA and READ_EXTERNAL_STORAGE, remove INTERNET if present
- [x] 1.7 Copy `tomatoai/model/assets/tomato_disease.tflite` to `src/assets/model/tomato_disease.tflite`
- [x] 1.8 Copy `tomatoai/model/assets/treatment_rules.json` to `src/assets/data/treatment_rules.json`

_Requirements: 1, 17_

---

## Task 2: Core utilities and labels

- [x] 2.1 Create `src/utils/labels.ts` - DISEASE_CLASSES readonly array (index order matching tomatoai/model/src/config.py), DiseaseKey type
- [x] 2.2 Create `src/utils/imagePreprocess.ts` - resize to 224x224, decode JPEG pixels, normalise to [0,1] Float32Array, commented approach explanation

_Requirements: 3, 4_

---

## Task 3: Localisation

- [x] 3.1 Create `src/i18n/en.json` with all English strings
- [x] 3.2 Create `src/i18n/yo.json` with all Yoruba strings
- [x] 3.3 Create `src/i18n/index.ts` - initI18n() with AsyncStorage persistence, setLanguage() helper

_Requirements: 7_

---

## Task 4: Hooks

- [x] 4.1 Create `src/hooks/useLanguage.ts` - reads persisted language on mount, exposes language state and toggle function

_Requirements: 7_

---

## Task 5: Services

- [x] 5.1 Create `src/services/inferenceService.ts` - InferenceService singleton, initialize(), diagnose(), dispose(), output tensor length validation
- [x] 5.2 Create `src/services/treatmentService.ts` - TreatmentService singleton, lookup() with locale fallback

_Requirements: 5, 6_

---

## Task 6: Navigation

- [x] 6.1 Create `src/navigation/AppNavigator.tsx` - typed RootStackParamList, stack navigator, headerShown false

_Requirements: 8_

---

## Task 7: Components

- [x] 7.1 Create `src/components/ConfidenceBadge.tsx` - percentage display, threshold colour logic
- [x] 7.2 Create `src/components/SeverityPill.tsx` - localised severity label, colour mapping
- [x] 7.3 Create `src/components/LanguageToggle.tsx` - two-segment EN/YO toggle, calls setLanguage on press
- [x] 7.4 Create `src/components/TreatmentGuide.tsx` - numbered steps, local products, expand/collapse with 2-step default
- [x] 7.5 Create `src/components/ResultCard.tsx` - disease name, ConfidenceBadge, SeverityPill, description

_Requirements: 12, 13, 14, 15_

---

## Task 8: Screens

- [x] 8.1 Create `src/screens/HomeScreen.tsx` - LanguageToggle, SVG icon, title/subtitle/description, Take Photo button, Upload from Gallery button, permission error handling
- [x] 8.2 Create `src/screens/DiagnoseScreen.tsx` - image preview, Analyse Leaf button, loading overlay, inline error, Retake button
- [x] 8.3 Create `src/screens/ResultScreen.tsx` - thumbnail, ResultCard, TreatmentGuide, Scan Again button, scrollable

_Requirements: 9, 10, 11_

---

## Task 9: App entry point

- [x] 9.1 Rewrite `App.tsx` - initialise model and i18n before rendering navigator, SplashScreen while loading, error state if init fails, dispose on unmount

_Requirements: 2_




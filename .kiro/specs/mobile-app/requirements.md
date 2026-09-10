# Requirements Document

## Introduction

TomatoAI is a React Native Android application that enables Nigerian smallholder farmers in low-connectivity regions to diagnose tomato plant diseases by photographing a leaf. The app runs entirely on-device: a quantized INT8 TFLite model and a bilingual treatment database are bundled inside the APK at build time. No network calls occur at runtime. The system classifies a leaf image into one of ten disease categories and presents actionable treatment guidance in either English or Yoruba, based on user preference.

The app is built for publication at SOCTHADICKconf'26. All code must meet publication-grade quality and architecture standards.

## Glossary

- **App**: The TomatoAI React Native Android application.
- **InferenceService**: Singleton service that loads the TFLite model once at startup and exposes a diagnose method.
- **TreatmentService**: Singleton service that looks up treatment data from the bundled treatment database.
- **ImagePreprocessor**: The image preprocessing utility that resizes and normalises a leaf image before inference.
- **AppNavigator**: The root stack navigator managing screen transitions.
- **HomeScreen**: The entry screen where the user selects an image source.
- **DiagnoseScreen**: The screen that displays the selected image and triggers inference.
- **ResultScreen**: The screen that displays the diagnosis result and treatment guidance.
- **ResultCard**: Component that renders the disease name, confidence, severity, and description.
- **TreatmentGuide**: Component that renders numbered treatment steps and local product recommendations.
- **LanguageToggle**: Component that switches the active locale between English and Yoruba.
- **ConfidenceBadge**: Component that renders the model confidence as a colour-coded percentage.
- **SeverityPill**: Component that renders a colour-coded disease severity label.
- **DiagnosisResult**: TypeScript interface representing the output of a single inference: disease key, confidence score, and all class probabilities.
- **TreatmentEntry**: TypeScript interface representing one entry from the treatment database: name, severity, description, treatment steps, and local products.
- **TFLite model**: The quantized INT8 MobileNetV2-based model bundled at `src/assets/model/tomato_disease.tflite`, producing a 10-class softmax output tensor.
- **Treatment database**: The JSON file bundled at `src/assets/data/treatment_rules.json` containing treatment data for all 10 disease classes in English and Yoruba.
- **Disease class index**: The zero-based integer index mapping TFLite output tensor position to disease label. Index order must match the trained model exactly (see Requirement 3).
- **Locale**: The active display language, either `en` (English) or `yo` (Yoruba).
- **Language preference**: The persisted locale string stored in AsyncStorage under the key `tomatoai_language`.
- **Splash screen**: A non-interactive loading screen shown while the App initialises the model and i18n system, displaying the tomato leaf icon and the text "TomatoAI" with no spinner.
- **224x224**: The required pixel dimensions of the preprocessed input image for the TFLite model.

## Requirements

---

### Requirement 1: Offline-only operation

**User Story:** As a smallholder farmer in a low-connectivity region, I want the app to work without an internet connection, so that I can diagnose diseases regardless of network availability.

#### Acceptance Criteria

1. THE App SHALL NOT declare INTERNET permission in `AndroidManifest.xml`.
2. THE App SHALL bundle the TFLite model and treatment database inside the APK at build time.
3. THE App SHALL perform all inference and treatment lookups using only bundled assets.
4. THE App SHALL function fully on Android API level 26 and above without any network calls.

---

### Requirement 2: Application initialisation and splash screen

**User Story:** As a user, I want the app to load quickly and silently, so that I am not confused by a blank screen while the model initialises.

#### Acceptance Criteria

1. WHEN the App mounts, THE App SHALL initialise the InferenceService and the i18n system before rendering the AppNavigator.
2. WHILE the App is initialising, THE App SHALL display a splash screen containing the tomato leaf icon and the text "TomatoAI".
3. WHILE the App is initialising, THE App SHALL NOT display a loading spinner on the splash screen.
4. WHEN the App unmounts, THE App SHALL call `inferenceService.dispose()` to release native TFLite resources.
5. IF initialisation of the InferenceService fails, THEN THE App SHALL surface a readable error message to the user and SHALL NOT proceed to render the AppNavigator.

---

### Requirement 3: Disease class label mapping

**User Story:** As a developer integrating the TFLite model, I want the label index order to match the trained model output tensor exactly, so that diagnosis results are correct.

#### Acceptance Criteria

1. THE App SHALL define disease class labels in `src/utils/labels.ts` at the following zero-based indices, matching `tomatoai/model/src/config.py` exactly:
   - 0: `Bacterial_spot`
   - 1: `Early_blight`
   - 2: `Healthy`
   - 3: `Late_blight`
   - 4: `Leaf_Mold`
   - 5: `Septoria_leaf_spot`
   - 6: `Spider_mites`
   - 7: `Target_Spot`
   - 8: `Tomato_mosaic_virus`
   - 9: `Tomato_Yellow_Leaf_Curl_Virus`
2. THE App SHALL export these labels as a typed readonly array so that out-of-range access is a compile-time error.
3. IF the TFLite output tensor length does not equal 10, THEN THE InferenceService SHALL throw a descriptive error rather than silently returning an incorrect result.

---

### Requirement 4: Image preprocessing

**User Story:** As a developer, I want leaf images to be consistently resized and normalised before inference, so that the model receives input in the format it was trained on.

#### Acceptance Criteria

1. WHEN an image URI is passed to the ImagePreprocessor, THE ImagePreprocessor SHALL resize the image to 224x224 pixels using `react-native-image-resizer`.
2. WHEN the resized image is available, THE ImagePreprocessor SHALL read its pixel data and produce a `Float32Array` of length `224 * 224 * 3` with values normalised to the range `[0, 1]`.
3. THE ImagePreprocessor SHALL extract pixels in RGB channel order matching the training normalisation (divide by 255.0, no mean subtraction or std division).
4. IF pixel extraction fails for any reason, THEN THE ImagePreprocessor SHALL throw a descriptive error that propagates to the DiagnoseScreen.
5. THE ImagePreprocessor SHALL document the pixel extraction approach in a code comment explaining why that approach was chosen.

---

### Requirement 5: On-device inference

**User Story:** As a farmer, I want the app to identify the disease in my leaf photo, so that I know what is wrong with my crop.

#### Acceptance Criteria

1. THE InferenceService SHALL load the TFLite model from the bundled asset path exactly once during application startup.
2. WHEN `inferenceService.diagnose(imageUri)` is called, THE InferenceService SHALL preprocess the image and run inference using the loaded TFLite model.
3. WHEN inference completes, THE InferenceService SHALL return a `DiagnosisResult` containing the disease key of the highest-probability class, its confidence score as a value in `[0, 1]`, and the full array of all 10 class probabilities.
4. IF the model is not yet loaded when `diagnose` is called, THEN THE InferenceService SHALL throw a descriptive error.
5. IF inference throws an exception, THEN THE InferenceService SHALL propagate the error with a descriptive message rather than returning a default or silent result.
6. THE InferenceService SHALL expose a `dispose()` method that releases all native TFLite resources.

---

### Requirement 6: Treatment lookup

**User Story:** As a farmer, I want to receive treatment guidance for the diagnosed disease in my language, so that I can act on the diagnosis immediately.

#### Acceptance Criteria

1. THE TreatmentService SHALL load treatment data from the bundled treatment database at startup.
2. WHEN `treatmentService.lookup(diseaseKey, locale)` is called with a valid disease key and locale, THE TreatmentService SHALL return a `TreatmentEntry` containing the disease name, severity level, description, ordered treatment steps, and local product recommendations.
3. WHEN `treatmentService.lookup` is called with locale `yo`, THE TreatmentService SHALL return Yoruba-language strings.
4. WHEN `treatmentService.lookup` is called with locale `en`, THE TreatmentService SHALL return English-language strings.
5. IF `treatmentService.lookup` is called with a disease key not present in the treatment database, THEN THE TreatmentService SHALL throw a descriptive error.
6. IF `treatmentService.lookup` is called with an unsupported locale, THEN THE TreatmentService SHALL fall back to `en` and log a warning in `__DEV__` mode.

---

### Requirement 7: Localisation system

**User Story:** As a Yoruba-speaking farmer, I want the app interface in my language, so that I can understand the diagnosis without needing English literacy.

#### Acceptance Criteria

1. THE App SHALL support exactly two locales: `en` (English) and `yo` (Yoruba).
2. THE App SHALL initialise i18next using the language preference persisted in AsyncStorage under the key `tomatoai_language`, falling back to `en` if no preference is stored.
3. WHEN the user changes the locale via the LanguageToggle, THE App SHALL update all displayed strings immediately without requiring a restart.
4. WHEN the user changes the locale, THE App SHALL persist the new language preference to AsyncStorage under the key `tomatoai_language`.
5. THE App SHALL provide complete i18n string coverage for all user-visible text in both `en` and `yo`.
6. IF an i18n key is missing in the active locale, THEN THE App SHALL fall back to the `en` translation rather than displaying a raw key string.

---

### Requirement 8: Navigation

**User Story:** As a user, I want smooth transitions between the home, diagnosis, and result screens, so that the workflow feels natural.

#### Acceptance Criteria

1. THE AppNavigator SHALL implement a stack navigator with three screens: `Home`, `Diagnose`, and `Result`.
2. THE AppNavigator SHALL type the route parameters using a `RootStackParamList` where `Home` accepts no params, `Diagnose` accepts `{ imageUri: string }`, and `Result` accepts `{ imageUri: string; diagnosis: DiagnosisResult }`.
3. THE AppNavigator SHALL set `headerShown: false` on all three screens.
4. WHEN the user navigates to the DiagnoseScreen, THE App SHALL pass the selected image URI as a route parameter.
5. WHEN the user navigates to the ResultScreen, THE App SHALL pass both the image URI and the DiagnosisResult as route parameters.

---

### Requirement 9: Home screen

**User Story:** As a farmer, I want a clear home screen that explains the app and lets me take or upload a photo, so that I can start a diagnosis without instruction.

#### Acceptance Criteria

1. THE HomeScreen SHALL display the LanguageToggle in the top-right area.
2. THE HomeScreen SHALL display a tomato leaf SVG icon, a localised app title, subtitle, and description.
3. THE HomeScreen SHALL display a "Take Photo" button that requests camera access via `react-native-vision-camera`.
4. THE HomeScreen SHALL display an "Upload from Gallery" button that opens the image picker via `react-native-image-picker`.
5. WHEN an image is selected from either source, THE HomeScreen SHALL navigate to the DiagnoseScreen, passing the image URI as a route parameter.
6. IF camera permission is denied, THEN THE HomeScreen SHALL display a readable error message to the user.
7. IF image picker selection is cancelled, THE HomeScreen SHALL remain on the HomeScreen without displaying an error.

---

### Requirement 10: Diagnose screen

**User Story:** As a farmer, I want to review my photo before analysis and see clear feedback while waiting, so that I can retake if needed and trust the process.

#### Acceptance Criteria

1. THE DiagnoseScreen SHALL display the selected image at full width.
2. THE DiagnoseScreen SHALL display an "Analyse Leaf" button.
3. WHEN the user taps "Analyse Leaf", THE DiagnoseScreen SHALL call `inferenceService.diagnose(imageUri)` and display a loading overlay with a spinner for the duration of inference.
4. WHILE inference is running, THE DiagnoseScreen SHALL disable the "Analyse Leaf" button to prevent duplicate submissions.
5. WHEN inference succeeds, THE DiagnoseScreen SHALL navigate to the ResultScreen, passing the image URI and DiagnosisResult as route parameters.
6. IF inference fails, THEN THE DiagnoseScreen SHALL dismiss the loading overlay and display the error message inline, without navigating away.
7. THE DiagnoseScreen SHALL display a back arrow allowing the user to return to the HomeScreen.
8. THE DiagnoseScreen SHALL display a "Retake" button that navigates back to the HomeScreen.

---

### Requirement 11: Result screen

**User Story:** As a farmer, I want to see the disease name, confidence, and treatment steps after analysis, so that I can understand and act on the result.

#### Acceptance Criteria

1. THE ResultScreen SHALL display a thumbnail of the analysed image.
2. THE ResultScreen SHALL render a ResultCard with the disease name, ConfidenceBadge, SeverityPill, and localised disease description.
3. THE ResultScreen SHALL render a TreatmentGuide with numbered treatment steps and local product recommendations.
4. THE ResultScreen SHALL display a "Scan Again" button that navigates back to the HomeScreen.
5. THE ResultScreen SHALL be scrollable to accommodate long treatment content on small screens.
6. THE ResultScreen SHALL display a back arrow allowing the user to return to the DiagnoseScreen.
7. WHEN the locale changes while the ResultScreen is displayed, THE ResultScreen SHALL re-render with updated strings from the new locale.

---

### Requirement 12: ConfidenceBadge component

**User Story:** As a farmer, I want to see how confident the model is in its diagnosis, so that I can decide whether to trust the result.

#### Acceptance Criteria

1. THE ConfidenceBadge SHALL display the confidence value as a percentage rounded to the nearest integer.
2. WHEN confidence > 0.85, THE ConfidenceBadge SHALL apply the `highConfidence` colour (`#16A34A`).
3. WHEN confidence is between 0.65 and 0.85 inclusive, THE ConfidenceBadge SHALL apply the `medConfidence` colour (`#D97706`).
4. WHEN confidence < 0.65, THE ConfidenceBadge SHALL apply the `lowConfidence` colour (`#DC2626`).

---

### Requirement 13: SeverityPill component

**User Story:** As a farmer, I want a quick visual indicator of how serious the disease is, so that I can prioritise my response.

#### Acceptance Criteria

1. THE SeverityPill SHALL display a localised severity label sourced from the i18n system.
2. WHEN severity is `High`, THE SeverityPill SHALL apply `severityHigh` (`#DC2626`).
3. WHEN severity is `Medium`, THE SeverityPill SHALL apply `severityMedium` (`#D97706`).
4. WHEN severity is `Low`, THE SeverityPill SHALL apply `severityLow` (`#16A34A`).
5. WHEN severity is `None`, THE SeverityPill SHALL apply `severityNone` (`#52B788`).

---

### Requirement 14: TreatmentGuide component

**User Story:** As a farmer, I want to see treatment steps and recommended local products without the screen becoming overwhelming, so that I can follow the guidance at my own pace.

#### Acceptance Criteria

1. THE TreatmentGuide SHALL display treatment steps as a numbered list.
2. WHEN the TreatmentGuide first renders, THE TreatmentGuide SHALL display only the first two treatment steps.
3. WHEN the user taps "More Information", THE TreatmentGuide SHALL expand to display all treatment steps.
4. THE TreatmentGuide SHALL display a list of local product recommendations below the treatment steps.
5. WHEN expanded, THE TreatmentGuide SHALL display a "Show Less" control to collapse back to two steps.

---

### Requirement 15: LanguageToggle component

**User Story:** As a Yoruba-speaking farmer, I want a simple toggle to switch between English and Yoruba, so that I can change my language at any time.

#### Acceptance Criteria

1. THE LanguageToggle SHALL render two segments labelled "EN" and "YO".
2. WHEN a segment is active, THE LanguageToggle SHALL render it with the `primary` background colour and white text.
3. WHEN a segment is inactive, THE LanguageToggle SHALL render it with the `surface` background and `subtext` colour text.
4. WHEN the user taps a segment, THE LanguageToggle SHALL call the locale change handler and update the active segment immediately.

---

### Requirement 16: Colour system

**User Story:** As a developer maintaining the app, I want all colours defined in a single typed module, so that the UI is consistent and easy to update.

#### Acceptance Criteria

1. THE App SHALL define all colours in `src/theme/colors.ts` as a typed constant with no inline colour literals in any component file.
2. THE App SHALL include all colour tokens: `primary`, `accent`, `background`, `surface`, `border`, `text`, `subtext`, `error`, `warning`, `success`, `highConfidence`, `medConfidence`, `lowConfidence`, `severityHigh`, `severityMedium`, `severityLow`, `severityNone`.

---

### Requirement 17: Code quality and style enforcement

**User Story:** As a developer preparing a publication-grade research submission, I want the codebase to meet strict style and quality standards.

#### Acceptance Criteria

1. THE App SHALL use TypeScript throughout with no `any` types and no untyped component props.
2. THE App SHALL define all styles using `StyleSheet.create()` with no inline style objects.
3. THE App SHALL use no `console.log` in production code paths; debug logging SHALL be guarded with `__DEV__`.
4. THE App SHALL contain no commented-out dead code.
5. THE App SHALL include no `INTERNET` permission in `AndroidManifest.xml`.
6. THE App SHALL set `minSdkVersion` to 26 in the Android build configuration.
7. THE App SHALL use `camelCase` for variables and functions, `PascalCase` for components, types, and interfaces.
8. THE App SHALL write all code comments in lowercase, narrating intent rather than mechanics.

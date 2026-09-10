# Design Document

## Overview

The mobile-app is a React Native Android application that performs on-device tomato disease classification. A quantized INT8 TFLite model and a bilingual treatment database are bundled inside the APK. No network calls occur at runtime. The user photographs or selects a tomato leaf image, the app runs inference locally, and displays a diagnosis with treatment guidance in English or Yoruba.

## Architecture

The app follows a layered architecture where UI components depend on services, and services depend on bundled assets. Nothing in the service or utility layer imports from React or React Native - those layers are pure TypeScript.

```
screens / components  (React Native UI)
        |
   hooks / navigation  (state coordination)
        |
     services          (InferenceService, TreatmentService)
        |
       utils           (imagePreprocess, labels)
        |
  bundled assets       (tomato_disease.tflite, treatment_rules.json)
```

Dependencies point inward. Services do not import from screens. Screens do not contain business logic.

## Component Architecture

### Screen components

**HomeScreen**
- renders LanguageToggle, SVG icon, title/subtitle/description, two action buttons
- handles camera permission request via react-native-vision-camera
- handles gallery selection via react-native-image-picker
- on successful image acquisition, navigates to DiagnoseScreen with imageUri

**DiagnoseScreen**
- receives imageUri from route params
- renders full-width image preview
- on "Analyse Leaf" press, calls inferenceService.diagnose(imageUri)
- manages loading state (overlay + spinner) and error state (inline message)
- on success, navigates to ResultScreen with imageUri and DiagnosisResult

**ResultScreen**
- receives imageUri and DiagnosisResult from route params
- calls treatmentService.lookup(diseaseKey, language) to get TreatmentEntry
- renders image thumbnail, ResultCard, TreatmentGuide, Scan Again button
- scrollable via ScrollView to handle long treatment content

### Reusable components

**ConfidenceBadge** - pure display, no state. derives background colour from confidence value via threshold logic in the component.

**SeverityPill** - pure display, no state. maps severity string to colour token and i18n key.

**LanguageToggle** - controlled component. receives currentLang and onToggle as props. calls setLanguage from i18n module internally.

**TreatmentGuide** - has local expanded/collapsed state. collapses to first 2 steps by default.

**ResultCard** - composes ConfidenceBadge and SeverityPill. receives pre-fetched TreatmentEntry as a prop.

### Custom hooks

**useLanguage** - wraps language state and toggle logic. reads persisted language from AsyncStorage on mount. exposes `{ language, toggle }`.

## Data Flow

```
user selects image
      |
HomeScreen navigates to DiagnoseScreen with { imageUri }
      |
user taps "Analyse Leaf"
      |
inferenceService.diagnose(imageUri)
      |
  preprocessImage(imageUri)            <- imagePreprocess.ts
      | resize to 224x224              <- @bam.tech/react-native-image-resizer
      | read base64                    <- react-native-fs
      | decode JPEG, normalise [0,1]   <- manual byte extraction (see below)
      | return Float32Array [150528]
      |
  model.run([Float32Array])            <- react-native-fast-tflite
      |
  return DiagnosisResult { diseaseKey, confidence, allProbabilities }
      |
DiagnoseScreen navigates to ResultScreen with { imageUri, diagnosis }
      |
treatmentService.lookup(diseaseKey, language)
      |
ResultScreen renders ResultCard + TreatmentGuide
```

## Service Design

### InferenceService

Singleton class. Model is loaded once at app startup via `initialize()` called from App.tsx. This avoids cold-load latency on the first diagnosis.

```typescript
class InferenceService {
  private model: TensorflowModel | null = null

  async initialize(): Promise<void>
  async diagnose(imageUri: string): Promise<DiagnosisResult>
  dispose(): void
}

export const inferenceService = new InferenceService()
```

`diagnose` throws explicitly if `this.model` is null - no silent fallback.
Output tensor length is validated against NUM_CLASSES (10) before building DiagnosisResult.

### TreatmentService

Singleton class. Reads from the statically imported JSON at module load time - no async required.

```typescript
class TreatmentService {
  lookup(diseaseKey: DiseaseKey, language: 'en' | 'yo'): TreatmentEntry
}

export const treatmentService = new TreatmentService()
```

`lookup` throws if the disease key is not found. Falls back to `en` if the requested locale is absent for a key, logging a warning in `__DEV__`.

## Image Preprocessing Design

This is the most critical integration point. The TFLite model expects a float32 input tensor of shape (1, 224, 224, 3) with pixel values normalised to [0, 1] in RGB channel order. This matches the training pipeline in `tomatoai/model/src/convert.py` which divides by 255.0 with no mean subtraction.

### Approach: react-native-fast-tflite image helper

`react-native-fast-tflite` v1.x exposes a `resizeImageToTensor` helper that handles resize and pixel extraction natively via JSI. This is the preferred approach because:
- avoids JPEG header parsing in JS
- handles EXIF orientation automatically
- runs in native code, faster on low-end hardware

If the installed version does not expose this helper, the fallback is:

### Fallback: manual JPEG decode via react-native-fs

1. resize to 224x224 using `@bam.tech/react-native-image-resizer` (JPEG, quality 100)
2. read resized file as base64 via `RNFS.readFile(uri, 'base64')`
3. decode base64 to a Uint8Array using `Buffer.from(base64, 'base64')`
4. locate the JPEG Start of Scan (SOS) marker `0xFFDA` to find the start of pixel data
5. extract R, G, B bytes sequentially and divide by 255.0 into a Float32Array

The fallback comment in `imagePreprocess.ts` explains why raw byte extraction is used rather than a canvas or WebView bridge - adding a WebView bridge for a single preprocessing step would introduce unnecessary complexity and a cross-thread serialisation overhead on 2GB RAM devices.

## Navigation Design

Stack navigator with typed route params. All headers hidden - each screen implements its own back control.

```
RootStackParamList:
  Home:     undefined
  Diagnose: { imageUri: string }
  Result:   { imageUri: string; diagnosis: DiagnosisResult }
```

Navigation flows:
- Home -> Diagnose (on image acquired)
- Diagnose -> Result (on successful inference)
- Diagnose -> Home (Retake button or back arrow)
- Result -> Home (Scan Again button or back arrow)

## Localisation Design

i18next is initialised once in `src/i18n/index.ts` via `initI18n()`, called from App.tsx before rendering the navigator. Language preference is persisted to AsyncStorage under the key `tomatoai_language`.

The `useLanguage` hook is the single source of language state for all screens. It reads the persisted preference on mount and exposes a `toggle` function that both updates AsyncStorage and calls `i18n.changeLanguage`.

All localised strings are consumed via `useTranslation()` from react-i18next. No string literals appear in component files.

## App Initialisation Sequence

```
App mounts
  -> show SplashScreen (tomato leaf icon + "TomatoAI" text)
  -> await Promise.all([initI18n(), inferenceService.initialize()])
  -> if error: show error message, do not render AppNavigator
  -> if success: render AppNavigator
App unmounts
  -> inferenceService.dispose()
```

The splash is shown without a spinner because both initialisation tasks complete in under 1 second on target hardware (model load from bundled asset is a file read, not a network call).

## Android Configuration

- minSdkVersion: 26 (Android 8.0)
- targetSdkVersion: 34
- package: com.mobileapp
- permissions: CAMERA, READ_EXTERNAL_STORAGE only - no INTERNET
- TFLite model and treatment JSON bundled as assets via Metro bundler (require() in source)

### Asset bundling

`tomato_disease.tflite` is referenced via `require('../assets/model/tomato_disease.tflite')` and loaded by react-native-fast-tflite's asset resolver. Metro must be configured to include `.tflite` files as assets.

`metro.config.js` must add `tflite` to `assetExts`:

```javascript
assetExts: [...resolver.assetExts, 'tflite']
```

## Type Definitions

```typescript
// src/utils/labels.ts
export const DISEASE_CLASSES = [
  'tomato_bacterial_spot',
  'tomato_early_blight',
  'tomato_healthy',
  'tomato_late_blight',
  'tomato_leaf_mold',
  'tomato_septoria_leaf_spot',
  'tomato_spider_mites',
  'tomato_target_spot',
  'tomato_mosaic_virus',
  'tomato_yellow_leaf_curl_virus',
] as const

export type DiseaseKey = typeof DISEASE_CLASSES[number]

// src/services/inferenceService.ts
export interface DiagnosisResult {
  diseaseKey: DiseaseKey
  confidence: number           // 0-1
  allProbabilities: Record<DiseaseKey, number>
}

// src/services/treatmentService.ts
export interface TreatmentEntry {
  name: string
  severity: 'High' | 'Medium' | 'Low' | 'None'
  description: string
  treatment: string[]
  local_products: string[]
}
```

## File Structure

```
src/
  assets/
    model/tomato_disease.tflite
    data/treatment_rules.json
  theme/
    colors.ts
  utils/
    labels.ts
    imagePreprocess.ts
  i18n/
    index.ts
    en.json
    yo.json
  hooks/
    useLanguage.ts
  services/
    inferenceService.ts
    treatmentService.ts
  navigation/
    AppNavigator.tsx
  components/
    ConfidenceBadge.tsx
    SeverityPill.tsx
    LanguageToggle.tsx
    TreatmentGuide.tsx
    ResultCard.tsx
  screens/
    HomeScreen.tsx
    DiagnoseScreen.tsx
    ResultScreen.tsx
```

## Key Design Decisions

**Why a singleton service pattern rather than React context for inference?**
The TFLite model is a native resource with a fixed lifecycle - it is loaded once and disposed when the app closes. This maps naturally to a module-level singleton. Wrapping it in React context would couple a native resource to the React tree with no benefit.

**Why static import for treatment_rules.json rather than RNFS.readFile?**
The treatment database is read-only and known at build time. A static `require()` is resolved by Metro at bundle time, making it available synchronously with no async overhead on the critical render path.

**Why @bam.tech/react-native-image-resizer instead of the original package?**
The original `react-native-image-resizer` is deprecated and unmaintained. The bam.tech fork is the actively maintained successor with identical API.

**Why navigation v6 rather than v7?**
react-native-screens v4+ (required by navigation v7) requires React Native 0.82+. This project targets RN 0.74 for stability on mid-range Android hardware, so navigation v6 with react-native-screens v3 is the correct pairing.

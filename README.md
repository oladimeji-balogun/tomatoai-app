# TomatoAI Mobile App

An offline mobile app that diagnoses tomato leaf diseases from a photo, built for smallholder farmers in places with little or no internet. Inference runs entirely on the phone with a 2.8 MB INT8 TensorFlow Lite model, and the interface, disease descriptions and treatment advice are available in **English and Yoruba**.

**[Download the Android APK (v1.0.0)](https://github.com/oladimeji-balogun/tomatoai-app/releases/latest)**: Android 8.0 or newer; allow "Install unknown apps" when asked.

- **Model and training pipeline:** [oladimeji-balogun/tomatoai](https://github.com/oladimeji-balogun/tomatoai)
- **Paper:** O. O. Obe and O. Balogun, "An AI-Powered Offline Diagnostic Tool for Early Detection of Tomato Diseases to Support Sustainable Agriculture in Low-Connectivity Regions," Society for the Advancement of ICT & Comparative Knowledge (SOCTHADICK) Conference, 2026.

## What it does

1. Take a photo of a tomato leaf, or pick one from the gallery.
2. The app resizes it to 224×224 and runs a MobileNetV2 classifier on-device (CPU delegate).
3. It shows the predicted disease, a confidence badge, a severity level, and step-by-step treatment and prevention advice.

The model recognises 10 classes: Bacterial Spot, Early Blight, Healthy, Late Blight, Leaf Mold, Septoria Leaf Spot, Spider Mites, Target Spot, Tomato Mosaic Virus and Tomato Yellow Leaf Curl Virus.

**Low-confidence results are flagged, not hidden.** At 85% confidence or below, the result screen shows a "Not sure" warning and asks the farmer to retake the photo or check with an extension officer. On the PlantVillage test set, predictions at or above 0.6 confidence cover 91.6% of images with 99.16% accuracy.

**Known limitation: field photos.** The model was trained only on PlantVillage lab images (one leaf on a plain background). On real field photos it is much less accurate and tends to answer Late Blight or Early Blight: in a small check on 20 PlantDoc field photos it got about 5 right. For now, photograph a single leaf laid flat on a plain background. Retraining with field photos is planned (see the [model repo](https://github.com/oladimeji-balogun/tomatoai#results)).

## How it works

| Stage | Implementation |
|---|---|
| Image preprocessing | `src/utils/imagePreprocess.ts`: resize with `@bam.tech/react-native-image-resizer`, decode JPEG to uint8 RGB in pure JS with `jpeg-js` (avoids a native bridge on 2 GB RAM phones) |
| Inference | `src/services/inferenceService.ts`: singleton `react-native-fast-tflite` model loaded once at startup; input `(1, 224, 224, 3)` uint8, output 10-way softmax |
| Treatment lookup | `src/services/treatmentService.ts` over `src/assets/data/treatment_rules.json`, with parallel English/Yoruba fields |
| Localisation | `i18next` with `src/i18n/en.json` and `src/i18n/yo.json`; the chosen language is saved with AsyncStorage |
| Navigation | Typed stack navigator: Home → Diagnose → Result |

No network permission is needed for diagnosis; everything the app uses is bundled.

## Tech stack

React Native 0.74 (Hermes), TypeScript, react-native-fast-tflite, react-native-image-picker, React Navigation, i18next.

## Running it

Requirements: Node 18+, JDK 17 and the Android SDK (see the [React Native environment setup](https://reactnative.dev/docs/environment-setup)). Android `minSdkVersion` is 26.

```bash
npm install
npm start            # Metro bundler, in one terminal
npm run android      # build and install on an emulator or device, in another
```

iOS: run `cd ios && pod install && cd ..`, then `npm run ios`. The app has been developed and tested mainly on Android.

The model file the app loads is `android/app/src/main/res/raw/tomato_disease.tflite`. To use a newly trained model, export it with the pipeline in the model repo and replace that file (and `src/assets/model/tomato_disease.tflite`).

## License

MIT. See [LICENSE](LICENSE).

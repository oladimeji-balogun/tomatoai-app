// singleton service that loads the tflite model once at startup and exposes
// a diagnose method for on-device tomato disease classification

import {
  loadTensorflowModel,
  type TensorflowModel,
} from 'react-native-fast-tflite';

import {DISEASE_CLASSES, type DiseaseKey} from '../utils/labels';
import {preprocessImage} from '../utils/imagePreprocess';

const NUM_CLASSES = 10;

export interface DiagnosisResult {
  diseaseKey: DiseaseKey;
  confidence: number;
  allProbabilities: Record<DiseaseKey, number>;
}

class InferenceService {
  private model: TensorflowModel | null = null;

  // loads the bundled tflite model from assets. called once at app startup.
  async initialize(): Promise<void> {
    // on android, the library resolves bare names via res/raw resources.
    // the file lives at android/app/src/main/res/raw/tomato_disease.tflite
    // and is looked up by resource name without extension.
    // using default cpu delegate because nnapi is unreliable on emulators.
    this.model = await loadTensorflowModel({url: 'tomato_disease'}, 'default');
  }

  // runs preprocessing and inference on a leaf image uri, returning the
  // top predicted disease, its confidence, and all class probabilities
  async diagnose(imageUri: string): Promise<DiagnosisResult> {
    if (this.model === null) {
      throw new Error(
        'inferenceService: model not loaded. call initialize() before diagnose()',
      );
    }

    const tensor = await preprocessImage(imageUri);
    const outputBuffers = await this.model.run([tensor]);
    const outputTensor =
      outputBuffers[0] instanceof Float32Array
        ? outputBuffers[0]
        : new Float32Array(outputBuffers[0].buffer);

    if (outputTensor.length !== NUM_CLASSES) {
      throw new Error(
        `inferenceService: output tensor length (${outputTensor.length}) ` +
          `does not match expected class count (${NUM_CLASSES})`,
      );
    }

    // find argmax and build probabilities record
    let maxIndex = 0;
    let maxValue = outputTensor[0];
    const allProbabilities = {} as Record<DiseaseKey, number>;

    for (let i = 0; i < NUM_CLASSES; i++) {
      const probability = outputTensor[i];
      allProbabilities[DISEASE_CLASSES[i]] = probability;

      if (probability > maxValue) {
        maxValue = probability;
        maxIndex = i;
      }
    }

    return {
      diseaseKey: DISEASE_CLASSES[maxIndex],
      confidence: maxValue,
      allProbabilities,
    };
  }

  // releases native tflite resources. called when app unmounts.
  dispose(): void {
    this.model = null;
  }
}

export const inferenceService = new InferenceService();

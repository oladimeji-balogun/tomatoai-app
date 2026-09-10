// resizes and decodes a leaf image into a float32 tensor for the tflite model.
// the model expects input shaped (1, 224, 224, 3) normalised to [0, 1] in rgb
// channel order with no mean subtraction, matching tomatoai/model/src/convert.py.
//
// why jpeg-js instead of a webview canvas or native pixel extraction module:
// a webview bridge for a single preprocessing step adds cross-thread
// serialisation overhead on 2gb ram target devices and introduces an
// unnecessary architectural dependency. react-native-fast-tflite v3 does not
// expose a resizeImageToTensor helper (v1 did). jpeg-js is a pure js decoder
// that runs on hermes without native bindings, keeping the preprocessing
// self-contained in the js layer. if a future tflite version re-introduces
// native pixel extraction, prefer that over this approach.

import ImageResizer from '@bam.tech/react-native-image-resizer';
import RNFS from 'react-native-fs';

const jpeg = require('jpeg-js') as {
  decode: (
    data: Uint8Array,
    opts: {useTArray: boolean; formatAsRGBA: boolean},
  ) => {width: number; height: number; data: Uint8Array};
};

const IMAGE_SIZE = 224;
const NUM_CHANNELS = 3;
const TENSOR_LENGTH = IMAGE_SIZE * IMAGE_SIZE * NUM_CHANNELS;

// decodes a base64 string to a Uint8Array without relying on Buffer or atob,
// which are not guaranteed across all hermes engine versions
function decodeBase64ToBytes(base64: string): Uint8Array {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(128);
  for (let i = 0; i < chars.length; i++) {
    lookup[chars.charCodeAt(i)] = i;
  }

  let paddingCount = 0;
  if (base64[base64.length - 1] === '=') {
    paddingCount++;
  }
  if (base64[base64.length - 2] === '=') {
    paddingCount++;
  }

  const byteLength = (base64.length * 3) / 4 - paddingCount;
  const bytes = new Uint8Array(byteLength);

  let byteIndex = 0;
  for (let i = 0; i < base64.length; i += 4) {
    const a = lookup[base64.charCodeAt(i)];
    const b = lookup[base64.charCodeAt(i + 1)];
    const c = lookup[base64.charCodeAt(i + 2)];
    const d = lookup[base64.charCodeAt(i + 3)];

    // eslint-disable-next-line no-bitwise
    bytes[byteIndex++] = (a << 2) | (b >> 4);
    if (byteIndex < byteLength) {
      // eslint-disable-next-line no-bitwise
      bytes[byteIndex++] = ((b & 0x0f) << 4) | (c >> 2);
    }
    if (byteIndex < byteLength) {
      // eslint-disable-next-line no-bitwise
      bytes[byteIndex++] = ((c & 0x03) << 6) | d;
    }
  }

  return bytes;
}

/**
 * preprocesses a leaf image for tflite inference.
 * resizes to 224x224 and decodes jpeg pixels as uint8 rgb values (0-255).
 * the quantized int8 model expects uint8 input, not float32.
 *
 * @param imageUri - file uri of the source image (from camera or gallery)
 * @returns Uint8Array of length 150528 (224 * 224 * 3) ready for model input
 * @throws if resize, file read, or pixel decode fails
 */
export async function preprocessImage(imageUri: string): Promise<Uint8Array> {
  // resize to exact model input dimensions using stretch mode to guarantee
  // 224x224 regardless of source aspect ratio. jpeg quality 100 minimises
  // compression artifacts while keeping the output decodable by jpeg-js.
  const resized = await ImageResizer.createResizedImage(
    imageUri,
    IMAGE_SIZE,
    IMAGE_SIZE,
    'JPEG',
    100,
    0,
    null,
    false,
    {mode: 'stretch', onlyScaleDown: false},
  );

  // read the resized jpeg as base64 from the temp file path
  const base64Data = await RNFS.readFile(resized.uri, 'base64');

  // decode base64 to raw jpeg file bytes
  const jpegBytes = decodeBase64ToBytes(base64Data);

  // decode jpeg to raw rgb pixel data using jpeg-js.
  // useTArray: true avoids Buffer dependency (not available on hermes).
  // formatAsRGBA: false gives us rgb triplets directly, matching model input.
  const decoded = jpeg.decode(jpegBytes, {
    useTArray: true,
    formatAsRGBA: false,
  });

  if (decoded.width !== IMAGE_SIZE || decoded.height !== IMAGE_SIZE) {
    throw new Error(
      `imagePreprocess: decoded dimensions (${decoded.width}x${decoded.height}) ` +
        `do not match expected ${IMAGE_SIZE}x${IMAGE_SIZE}`,
    );
  }

  if (decoded.data.length !== TENSOR_LENGTH) {
    throw new Error(
      `imagePreprocess: decoded pixel count (${decoded.data.length}) does not ` +
        `match expected tensor length (${TENSOR_LENGTH})`,
    );
  }

  // return raw uint8 pixel values directly - the quantized model
  // handles its own internal normalization from uint8 input
  return decoded.data;
}

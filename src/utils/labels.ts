// ordered class labels - index order matches tomatoai/model/src/config.py.
// this must follow the alphabetical directory sort the model was trained with,
// so TYLCV (capital y) precedes mosaic (lowercase m). swapping these two showed
// the wrong virus name and treatment for those classes.
export const DISEASE_CLASSES = [
  'Bacterial_spot',
  'Early_blight',
  'Healthy',
  'Late_blight',
  'Leaf_Mold',
  'Septoria_leaf_spot',
  'Spider_mites',
  'Target_Spot',
  'Tomato_Yellow_Leaf_Curl_Virus',
  'Tomato_mosaic_virus',
] as const;

export type DiseaseKey = (typeof DISEASE_CLASSES)[number];

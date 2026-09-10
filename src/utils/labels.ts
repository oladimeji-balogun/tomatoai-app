// ordered class labels - index order matches tomatoai/model/src/config.py
export const DISEASE_CLASSES = [
  'Bacterial_spot',
  'Early_blight',
  'Healthy',
  'Late_blight',
  'Leaf_Mold',
  'Septoria_leaf_spot',
  'Spider_mites',
  'Target_Spot',
  'Tomato_mosaic_virus',
  'Tomato_Yellow_Leaf_Curl_Virus',
] as const;

export type DiseaseKey = (typeof DISEASE_CLASSES)[number];

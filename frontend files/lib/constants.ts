import { CLASS_NAMES, type ClassInfo, type ClassName, type ModelMetrics } from './types';

export { CLASS_NAMES };

export const MODEL_NAME = 'DenseNet121';
export const MODEL_VERSION = '1.0';
export const TEST_ACCURACY = 92.7;
export const MACRO_F1 = 91.4;

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
export const ACCEPTED_EXTENSIONS = '.jpg,.jpeg,.png';

export const NAV_ITEMS = [
  { label: 'Overview', href: '/' },
  { label: 'Analyze', href: '/analyze' },
  { label: 'History', href: '/history' },
  { label: 'Research', href: '/research' },
  { label: 'Learn', href: '/learn' },
];

export const CLASS_INFOS: Record<ClassName, ClassInfo> = {
  Chickenpox: {
    name: 'Chickenpox',
    key: 'Chickenpox',
    short: 'Viral exanthem (VZV)',
    description:
      'A common viral illness most often seen in children, marked by an itchy, blister-like rash that typically appears in successive crops across the body.',
    visualPatterns: [
      'Small fluid-filled blisters on a red base',
      'Lesions in multiple stages at the same time',
      'Often starts on the torso, face, then spreads',
    ],
    accent: 'amber',
    illustration: '/assets/skin-chickenpox.svg',
  },
  Measles: {
    name: 'Measles',
    key: 'Measles',
    short: 'Viral exanthem (measles virus)',
    description:
      'A highly contagious viral infection producing a characteristic flat, blotchy red rash that usually begins on the face and spreads downward.',
    visualPatterns: [
      'Flat red blotches that may merge',
      'Rash starting near the hairline and behind the ears',
      'Often accompanied by fever and cough',
    ],
    accent: 'amber',
    illustration: '/assets/skin-measles.svg',
  },
  Monkeypox: {
    name: 'Monkeypox',
    key: 'Monkeypox',
    short: 'Viral exanthem (mpox virus)',
    description:
      'A viral illness that can produce a distinctive rash evolving through stages, with lesions that may appear deep-seated and centrally umbilicated.',
    visualPatterns: [
      'Firm, deep-seated lesions with a central dip',
      'Evolves through vesicle, pustule, then scab',
      'May appear on face, palms, soles, or genital area',
    ],
    accent: 'warning',
    illustration: '/assets/skin-monkeypox.svg',
  },
  Normal: {
    name: 'Normal skin',
    key: 'Normal',
    short: 'No apparent infectious pattern',
    description:
      'Skin that the model did not find consistent with the trained infectious patterns. This does not rule out any condition.',
    visualPatterns: [
      'Even tone and texture',
      'No clustered blistering or blotchy eruption',
      'No deep-seated lesions or crusting',
    ],
    accent: 'success',
    illustration: '/assets/skin-normal.svg',
  },
};

export const MODEL_METRICS: ModelMetrics[] = [
  {
    name: 'DenseNet121',
    accuracy: 92.7,
    precision: 90.5,
    recall: 93.0,
    macroF1: 91.4,
    selected: true,
  },
  {
    name: 'ConvNeXt Tiny',
    accuracy: 92.7,
    precision: 91.4,
    recall: 91.7,
    macroF1: 90.8,
  },
  {
    name: 'ResNet50',
    accuracy: 91.2,
    precision: 88.0,
    recall: 92.2,
    macroF1: 89.4,
  },
  {
    name: 'EfficientNet B0',
    accuracy: 86.1,
    precision: 81.2,
    recall: 87.8,
    macroF1: 83.2,
  },
];

export const DATASET_SUMMARY = {
  total: 908,
  train: 635,
  validation: 136,
  test: 137,
};

export const PREPROCESSING = [
  { label: 'Stored image size', value: '256 px' },
  { label: 'Model input size', value: '224 px' },
  { label: 'Resize method', value: 'Square conversion (resize)' },
  { label: 'Color constancy', value: 'Shades-of-Gray' },
  { label: 'Normalization', value: 'ImageNet mean / std' },
];

export const CONFUSION_MATRIX = {
  classes: ['Chickenpox', 'Measles', 'Monkeypox', 'Normal'] as ClassName[],
  rows: [
    [39, 1, 2, 0],
    [1, 26, 0, 1],
    [2, 1, 40, 0],
    [0, 1, 0, 23],
  ],
};

export const TRAINING_CURVES = {
  epochs: Array.from({ length: 30 }, (_, i) => i + 1),
  trainAccuracy: [
    0.62, 0.74, 0.79, 0.83, 0.86, 0.88, 0.9, 0.91, 0.93, 0.94, 0.95, 0.955,
    0.96, 0.965, 0.97, 0.972, 0.975, 0.977, 0.979, 0.981, 0.982, 0.984,
    0.985, 0.986, 0.987, 0.988, 0.989, 0.989, 0.99, 0.991,
  ],
  valAccuracy: [
    0.58, 0.71, 0.76, 0.81, 0.84, 0.86, 0.87, 0.88, 0.89, 0.9, 0.9, 0.905,
    0.91, 0.912, 0.915, 0.916, 0.918, 0.919, 0.92, 0.921, 0.922, 0.923,
    0.923, 0.924, 0.925, 0.925, 0.926, 0.926, 0.926, 0.927,
  ],
  trainLoss: [
    0.95, 0.71, 0.58, 0.47, 0.39, 0.33, 0.28, 0.24, 0.21, 0.18, 0.16, 0.14,
    0.13, 0.12, 0.11, 0.1, 0.095, 0.09, 0.085, 0.08, 0.077, 0.074,
    0.071, 0.069, 0.067, 0.065, 0.063, 0.062, 0.061, 0.06,
  ],
  valLoss: [
    1.1, 0.82, 0.66, 0.55, 0.47, 0.42, 0.38, 0.35, 0.33, 0.31, 0.3, 0.29,
    0.285, 0.28, 0.275, 0.273, 0.27, 0.268, 0.266, 0.265, 0.264, 0.263,
    0.262, 0.261, 0.26, 0.259, 0.258, 0.258, 0.257, 0.257,
  ],
};

export const SAMPLE_IMAGES = [
  { name: 'sample-lesion-01.jpg', label: 'Sample A' },
  { name: 'sample-lesion-02.jpg', label: 'Sample B' },
  { name: 'sample-lesion-03.jpg', label: 'Sample C' },
];

export const LOADING_STEPS = [
  'Preparing image',
  'Applying preprocessing',
  'Running DenseNet121',
  'Preparing report',
];

export const DISCLAIMER_SHORT =
  'SkinScreen AI is a research screening tool and does not provide a medical diagnosis. Always consult a qualified healthcare professional for diagnosis and treatment.';

export const DISCLAIMER_LONG =
  'SkinScreen AI is a preliminary research screening prototype. It is not a medical device, does not provide a clinical diagnosis, and must not be used as a substitute for professional medical advice, diagnosis, or treatment. Model scores are uncalibrated outputs from a research classifier and do not represent medical probabilities. Always consult a qualified healthcare professional regarding any skin concern.';

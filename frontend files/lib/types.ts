export type ClassName = 'Chickenpox' | 'Measles' | 'Monkeypox' | 'Normal';

export const CLASS_NAMES: ClassName[] = [
  'Chickenpox',
  'Measles',
  'Monkeypox',
  'Normal',
];

export interface ScreeningResult {
  id: string;
  prediction: ClassName;
  scores: Record<ClassName, number>;
  model: string;
  modelVersion: string;
  abstained: boolean;
  processingTimeMs: number;
  createdAt: string;
  imageThumbnail?: string;
  imageName?: string;
  topScore?: number;
  mock?: boolean;
}

export interface ModelMetrics {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  macroF1: number;
  selected?: boolean;
}

export interface QualityCheck {
  label: string;
  ok: boolean;
  detail: string;
}

export interface ClassInfo {
  name: string;
  key: ClassName;
  short: string;
  description: string;
  visualPatterns: string[];
  accent: 'amber' | 'warning' | 'success' | 'teal';
  illustration: string;
}

export interface UploadedImage {
  id: string;
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  dataUrl: string;
  rotation: number;
}

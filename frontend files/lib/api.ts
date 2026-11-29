/** Client adapter for the local SkinScreen AI inference API. */

import type { ClassName, ScreeningResult, UploadedImage } from './types';

export interface AnalyzeRequest {
  image: UploadedImage;
}

export interface AnalyzeResponse extends ScreeningResult {
  mock: boolean;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
const CLASS_NAMES: ClassName[] = [
  'Chickenpox',
  'Measles',
  'Monkeypox',
  'Normal',
];

function isClassName(value: string): value is ClassName {
  return CLASS_NAMES.includes(value as ClassName);
}

function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Sends the browser image to FastAPI. Next.js rewrites /api/* to the Python
 * service during local development, so the UI does not need a hard-coded host.
 */
export async function analyzeImage(
  req: AnalyzeRequest,
  opts: { onProgress?: (step: number) => void } = {}
): Promise<AnalyzeResponse> {
  opts.onProgress?.(1);

  const imageResponse = await fetch(req.image.dataUrl);
  const imageBlob = await imageResponse.blob();
  const formData = new FormData();
  formData.append('file', imageBlob, req.image.name);

  opts.onProgress?.(2);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/predict`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'The inference service is not reachable. Start FastAPI on port 8000, then try again.'
    );
  }

  if (!response.ok) {
    let message =
      response.status === 502 || response.status === 504
        ? 'The inference service is not reachable. Start FastAPI on port 8000, then try again.'
        : 'The inference service could not analyze this image.';
    try {
      const body = (await response.json()) as { detail?: string; error?: string };
      message = body.detail ?? body.error ?? message;
    } catch {
      // Keep the generic message when the server response is not JSON.
    }
    throw new Error(message);
  }

  opts.onProgress?.(3);
  const payload = (await response.json()) as {
    id?: string;
    prediction?: string;
    scores?: Partial<Record<ClassName, number>>;
    topScore?: number;
    model?: string;
    modelVersion?: string;
    abstained?: boolean;
    processingTimeMs?: number;
    createdAt?: string;
    mock?: boolean;
  };

  if (!payload.prediction || !isClassName(payload.prediction) || !payload.scores) {
    throw new Error('The inference service returned an invalid prediction.');
  }

  const scores = Object.fromEntries(
    CLASS_NAMES.map((name) => [name, Number(payload.scores?.[name] ?? 0)])
  ) as Record<ClassName, number>;
  opts.onProgress?.(4);

  return {
    id: payload.id ?? newId(),
    prediction: payload.prediction,
    scores,
    model: payload.model ?? 'DenseNet121',
    modelVersion: payload.modelVersion ?? '1.0',
    abstained: Boolean(payload.abstained),
    processingTimeMs: Number(payload.processingTimeMs ?? 0),
    createdAt: payload.createdAt ?? new Date().toISOString(),
    imageThumbnail: req.image.dataUrl,
    imageName: req.image.name,
    topScore: Number(payload.topScore ?? scores[payload.prediction]),
    mock: Boolean(payload.mock),
  };
}

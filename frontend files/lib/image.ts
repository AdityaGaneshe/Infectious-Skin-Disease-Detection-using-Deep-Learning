import type { UploadedImage } from './types';
import {
  ACCEPTED_FILE_TYPES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from './constants';

export interface ValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateFile(file: File): ValidationResult {
  const type = file.type || (file.name.toLowerCase().endsWith('.png')
    ? 'image/png'
    : file.name.toLowerCase().match(/\.jpe?g$/)
      ? 'image/jpeg'
      : file.type);
  if (!ACCEPTED_FILE_TYPES.includes(type)) {
    return {
      ok: false,
      reason: `Unsupported file type. Please upload a JPG or PNG image.`,
    };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      reason: `File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`,
    };
  }
  if (file.size === 0) {
    return { ok: false, reason: 'This file appears to be empty.' };
  }
  return { ok: true };
}

export function loadImageDataUrl(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('This image could not be decoded.'));
      img.onload = () =>
        resolve({ dataUrl, width: img.naturalWidth, height: img.naturalHeight });
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Downscale an image data URL so stored thumbnails stay small enough for
 * localStorage. Keeps aspect ratio; targets a max dimension.
 */
export function downscaleDataUrl(
  dataUrl: string,
  maxDim = 512
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim) {
        resolve(dataUrl);
        return;
      }
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function fileToUploadedImage(
  file: File
): Promise<UploadedImage> {
  const { dataUrl, width, height } = await loadImageDataUrl(file);
  const thumb = await downscaleDataUrl(dataUrl, 1024);
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `img-${Date.now()}`,
    name: file.name,
    size: file.size,
    type: file.type || 'image/jpeg',
    width,
    height,
    dataUrl: thumb,
    rotation: 0,
  };
}

/** Rotate a data URL image by 90 degrees and return a new data URL. */
export function rotateDataUrl(dataUrl: string, degrees: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const rad = (degrees * Math.PI) / 180;
      const swap = degrees % 180 !== 0;
      canvas.width = swap ? img.naturalHeight : img.naturalWidth;
      canvas.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/** Crop a data URL image to a centered square; returns a new data URL. */
export function cropToSquare(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const offsetX = (img.naturalWidth - size) / 2;
      const offsetY = (img.naturalHeight - size) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, offsetX, offsetY, size, size, 0, 0, size, size);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

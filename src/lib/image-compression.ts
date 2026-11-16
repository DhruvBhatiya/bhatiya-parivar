/**
 * Client-Side Image Compression Utility
 * Compresses images (JPEG, PNG, WebP) in-browser using HTML5 Canvas API
 * Preserves aspect ratio, optimizes dimensions, maintains transparency, and avoids redundant compression.
 */

export interface CompressionOptions {
  maxDimension?: number; // Maximum width or height in pixels (default: 2048)
  quality?: number; // Compression quality from 0.1 to 1.0 (default: 0.82)
  skipIfSmallerThanBytes?: number; // Skip compression if image is already small (default: 300KB)
}

export interface CompressionResult {
  file: File;
  previewUrl: string;
  originalSize: number;
  compressedSize: number;
  originalSizeFormatted: string;
  compressedSizeFormatted: string;
  savedBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  wasCompressed: boolean;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const SUPPORTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const SUPPORTED_EXTS = ['jpg', 'jpeg', 'png', 'webp'];

/**
 * Validates if the file is a supported image format
 */
export function isSupportedImage(file: File): boolean {
  if (!file) return false;
  const mime = file.type.toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return SUPPORTED_TYPES.includes(mime) || SUPPORTED_EXTS.includes(ext);
}

/**
 * Compresses an image file on the client side before uploading.
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const {
    maxDimension = 2048,
    quality = 0.82,
    skipIfSmallerThanBytes = 300 * 1024, // 300KB
  } = options;

  if (!isSupportedImage(file)) {
    throw new Error(`Unsupported image format (${file.type || file.name}). Please select a JPEG, PNG, or WebP image.`);
  }

  // Load the image into an HTMLImageElement
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image file. The image may be corrupted.'));
    };

    image.src = objectUrl;
  });

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  // Determine if image already satisfies optimal constraints
  const isAlreadySmall = file.size <= skipIfSmallerThanBytes;
  const isWithinDimensions = naturalWidth <= maxDimension && naturalHeight <= maxDimension;

  // If already small and within dimensions, skip re-compression to preserve pixel-perfect fidelity
  if (isAlreadySmall && isWithinDimensions) {
    const previewUrl = URL.createObjectURL(file);
    return {
      file,
      previewUrl,
      originalSize: file.size,
      compressedSize: file.size,
      originalSizeFormatted: formatBytes(file.size),
      compressedSizeFormatted: formatBytes(file.size),
      savedBytes: 0,
      savedPercent: 0,
      width: naturalWidth,
      height: naturalHeight,
      wasCompressed: false,
    };
  }

  // Calculate scaled dimensions preserving aspect ratio
  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth > targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  // Create offscreen canvas for rendering
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { alpha: true });

  if (!ctx) {
    throw new Error('Canvas 2D rendering context is not supported in this browser.');
  }

  // Configure high-quality downsampling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Determine optimal output format
  const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
  const isWebp = file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp');

  let outputType: string;
  let fileExtension: string;

  if (isPng) {
    // WebP preserves alpha transparency with superior compression efficiency (often 70-90% smaller)
    outputType = 'image/webp';
    fileExtension = '.webp';
  } else if (isWebp) {
    outputType = 'image/webp';
    fileExtension = '.webp';
  } else {
    // Default to JPEG with white background fill to prevent black borders
    outputType = 'image/jpeg';
    fileExtension = '.jpg';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  // Render downsampled image onto canvas
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Convert canvas to Blob
  const compressedBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas image encoding failed.'));
        }
      },
      outputType,
      quality
    );
  });

  // If compressed size didn't improve upon original file, fallback to original
  if (compressedBlob.size >= file.size && isWithinDimensions) {
    const previewUrl = URL.createObjectURL(file);
    return {
      file,
      previewUrl,
      originalSize: file.size,
      compressedSize: file.size,
      originalSizeFormatted: formatBytes(file.size),
      compressedSizeFormatted: formatBytes(file.size),
      savedBytes: 0,
      savedPercent: 0,
      width: naturalWidth,
      height: naturalHeight,
      wasCompressed: false,
    };
  }

  // Construct new File preserving base name
  const originalBaseName = file.name.replace(/\.[^/.]+$/, '');
  const newFileName = `${originalBaseName}_compressed${fileExtension}`;
  const compressedFile = new File([compressedBlob], newFileName, {
    type: outputType,
    lastModified: Date.now(),
  });

  const savedBytes = Math.max(0, file.size - compressedBlob.size);
  const savedPercent = Math.round((savedBytes / file.size) * 100);
  const previewUrl = URL.createObjectURL(compressedBlob);

  return {
    file: compressedFile,
    previewUrl,
    originalSize: file.size,
    compressedSize: compressedBlob.size,
    originalSizeFormatted: formatBytes(file.size),
    compressedSizeFormatted: formatBytes(compressedBlob.size),
    savedBytes,
    savedPercent,
    width: targetWidth,
    height: targetHeight,
    wasCompressed: true,
  };
}

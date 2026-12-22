/**
 * Compresses an uploaded image file to a crisp, lightweight WebP/JPEG data URL
 * so multiple product photos stay comfortably inside Firestore's subcollection limits.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 960,
  targetMaxChars = 115000
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas unavailable.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const attempts: [string, number][] = [
      ['image/webp', 0.8],
      ['image/webp', 0.65],
      ['image/webp', 0.5],
      ['image/jpeg', 0.72],
      ['image/jpeg', 0.56],
      ['image/jpeg', 0.42],
    ];

    for (const [mime, quality] of attempts) {
      const dataUrl = canvas.toDataURL(mime, quality);
      if (dataUrl.length <= targetMaxChars) {
        return dataUrl;
      }
    }

    // Final downscale fallback for very detailed photos
    const smallerCanvas = document.createElement('canvas');
    smallerCanvas.width = Math.max(1, Math.round(width * 0.68));
    smallerCanvas.height = Math.max(1, Math.round(height * 0.68));
    const sCtx = smallerCanvas.getContext('2d');
    if (sCtx) {
      sCtx.drawImage(img, 0, 0, smallerCanvas.width, smallerCanvas.height);
      const fallback = smallerCanvas.toDataURL('image/jpeg', 0.52);
      if (fallback.length <= 138000) {
        return fallback;
      }
    }

    throw new Error('Image is still too large after compression. Try a smaller photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('data:image/')
  );
}

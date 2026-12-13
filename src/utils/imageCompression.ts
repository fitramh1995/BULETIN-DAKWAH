export interface CompressedBannerResult {
  dataUrl: string;
  width: number;
  height: number;
}

const MAX_INPUT_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
const MAX_OUTPUT_WIDTH = 1000;
const MAX_OUTPUT_HEIGHT = 700;

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function isSupportedImageFile(file: File): boolean {
  if (file.type && ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return ALLOWED_EXTENSIONS.has(ext);
}

function hasTransparentPixels(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  try {
    const sampleData = ctx.getImageData(0, 0, width, height).data;
    // Sample every 16th pixel for speed while reliably catching transparent backgrounds
    for (let i = 3; i < sampleData.length; i += 64) {
      if (sampleData[i] < 250) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Memvalidasi dan mengompresi file gambar banner iklan di sisi klien (browser)
 * ke format JPEG atau PNG agar hemat kuota localStorage dan kompatibel penuh
 * dengan pratinjau cetak, PDF, serta Word (.docx).
 */
export async function compressBannerImageFile(file: File): Promise<CompressedBannerResult> {
  if (!isSupportedImageFile(file)) {
    throw new Error(
      `Format file "${file.name}" tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WEBP.`
    );
  }

  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error(
      `Ukuran file "${file.name}" melebihi 12 MB. Gunakan gambar berukuran lebih kecil.`
    );
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () =>
        reject(new Error(`Gagal membaca gambar "${file.name}". Pastikan file tidak rusak.`));
      imageEl.src = objectUrl;
    });

    const sourceWidth = Math.max(1, img.naturalWidth || img.width || 800);
    const sourceHeight = Math.max(1, img.naturalHeight || img.height || 400);

    const scale = Math.min(1, MAX_OUTPUT_WIDTH / sourceWidth, MAX_OUTPUT_HEIGHT / sourceHeight);
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser gagal memproses kanvas gambar.');
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const isPngOrWebp =
      file.type.toLowerCase() === 'image/png' ||
      file.type.toLowerCase() === 'image/webp' ||
      /\.(png|webp)$/i.test(file.name);

    const keepPng = isPngOrWebp && hasTransparentPixels(ctx, targetWidth, targetHeight);

    let dataUrl: string;
    if (keepPng) {
      dataUrl = canvas.toDataURL('image/png');
    } else {
      // Fill white background before JPEG export in case WEBP/PNG had subtle edges
      const opaqueCanvas = document.createElement('canvas');
      opaqueCanvas.width = targetWidth;
      opaqueCanvas.height = targetHeight;
      const opaqueCtx = opaqueCanvas.getContext('2d');
      if (opaqueCtx) {
        opaqueCtx.fillStyle = '#FFFFFF';
        opaqueCtx.fillRect(0, 0, targetWidth, targetHeight);
        opaqueCtx.drawImage(canvas, 0, 0);
        dataUrl = opaqueCanvas.toDataURL('image/jpeg', 0.82);
      } else {
        dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      }
    }

    return {
      dataUrl,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function getImageDimensionsFromDataUrl(
  dataUrl: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || img.width || 800,
        height: img.naturalHeight || img.height || 400,
      });
    img.onerror = () => resolve({ width: 800, height: 400 });
    img.src = dataUrl;
  });
}

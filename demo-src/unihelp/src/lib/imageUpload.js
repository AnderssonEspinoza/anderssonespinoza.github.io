export const MAX_POST_IMAGE_BYTES = 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo procesar la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });

const canvasToBlob = (canvas, type, quality) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('No se pudo optimizar la imagen.'));
        return;
      }
      resolve(blob);
    }, type, quality);
  });

export const optimizeImageForUpload = async (file) => {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Solo se permiten imágenes JPG, PNG o WEBP.');
  }

  const MAX_DIMENSION = 1600;
  const needsResize = file.size > MAX_POST_IMAGE_BYTES;
  if (!needsResize) return file;

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('No se pudo optimizar la imagen.');
  }

  context.drawImage(image, 0, 0, width, height);

  const targetType = file.type === 'image/png' ? 'image/png' : 'image/webp';
  const qualitySteps = [0.86, 0.8, 0.74, 0.68, 0.62];

  for (const quality of qualitySteps) {
    const blob = await canvasToBlob(canvas, targetType, quality);
    if (blob.size <= MAX_POST_IMAGE_BYTES) {
      const extension = targetType === 'image/png' ? 'png' : 'webp';
      const safeBaseName = file.name.replace(/\.[^.]+$/, '') || 'imagen';
      return new File([blob], `${safeBaseName}.${extension}`, {
        type: targetType,
        lastModified: Date.now()
      });
    }
  }

  throw new Error('La imagen sigue siendo muy grande incluso tras optimizarla. Usa una imagen más liviana.');
};


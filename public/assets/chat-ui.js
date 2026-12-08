const MAX_INPUT_BYTES = 16 * 1024 * 1024;
const MAX_JPEG_BYTES = 640 * 1024;
const ALLOWED_PHOTOS = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
const PHOTO_NAME = /\.(?:jpe?g|png|webp|heic|heif)$/i;

function canvasJpeg(canvas, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
}

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function prepareChatPhoto(file) {
  if (!file || !(ALLOWED_PHOTOS.has(file.type) || (!file.type && PHOTO_NAME.test(file.name)))) {
    throw new Error('Выберите фотографию в формате JPG, PNG, WebP или HEIC.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Выберите фотографию размером до 16 МБ.');
  }

  const source = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = source;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('Пустое изображение');

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Нет контекста изображения');

    // Render pixels into a new JPEG so source metadata does not accompany the upload.
    for (const [edge, quality] of [[1280, .84], [1280, .68], [960, .68], [720, .62]]) {
      const ratio = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      context.fillStyle = '#fff3db';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const jpeg = await canvasJpeg(canvas, quality);
      if (jpeg?.type === 'image/jpeg' && jpeg.size <= MAX_JPEG_BYTES) return await dataUrl(jpeg);
    }
  } catch {
    throw new Error('Не удалось открыть фото. Попробуйте выбрать JPG или PNG.');
  } finally {
    URL.revokeObjectURL(source);
  }
  throw new Error('Фотография слишком большая. Выберите файл меньшего размера.');
}

export function chatPhotoUrl(value) {
  return typeof value === 'string' && /^\/api\/chat-photo\.php\?id=[1-9]\d{0,15}$/.test(value) ? value : null;
}

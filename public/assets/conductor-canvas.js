const FPS = 24;
const ALPHA = Uint8ClampedArray.from({ length: 256 }, (_, value) => {
  const x = Math.max(0, Math.min(1, (value / 255 - 0.06) / 0.88));
  return 255 * x * x * (3 - 2 * x);
});

export function createConductorCanvas(canvas, WIDTH = 228, HEIGHT = 304) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const output = canvas.getContext('2d');
  const packed = document.createElement('canvas');
  packed.width = 2 * WIDTH;
  packed.height = HEIGHT;
  const reader = packed.getContext('2d', { willReadFrequently: true });
  if (!output || !reader) return null;

  const frames = new WeakMap();
  function decode(video) {
    if (!video) return null;
    let frame = frames.get(video);
    if (video.readyState < 2 || video.seeking || !video.videoWidth) return frame ?? null;
    const index = Math.floor(video.currentTime * FPS + 0.02);
    if (frame?.index === index) return frame;
    if (!frame) {
      const buffer = document.createElement('canvas');
      buffer.width = WIDTH;
      buffer.height = HEIGHT;
      const ctx = buffer.getContext('2d');
      if (!ctx) return null;
      frame = { buffer, ctx, image: ctx.createImageData(WIDTH, HEIGHT), index: -1 };
      frames.set(video, frame);
    }
    reader.drawImage(video, 0, 0, packed.width, HEIGHT);
    const source = reader.getImageData(0, 0, packed.width, HEIGHT).data;
    const dest = frame.image.data;
    const rowBytes = 4 * WIDTH;
    for (let y = 0; y < HEIGHT; y++) {
      const start = y * rowBytes;
      for (let x = 0; x < rowBytes; x += 4) {
        const color = 2 * start + x;
        const pixel = start + x;
        dest[pixel] = source[color];
        dest[pixel + 1] = source[color + 1];
        dest[pixel + 2] = source[color + 2];
        dest[pixel + 3] = ALPHA[source[color + rowBytes]];
      }
    }
    frame.ctx.putImageData(frame.image, 0, 0);
    frame.index = index;
    return frame;
  }

  let rendered = null;
  let previous = null;
  let renderedIndex = -1;
  let previousIndex = -1;
  let fraction = 1;

  function clear() {
    if (rendered || previous) output.clearRect(0, 0, WIDTH, HEIGHT);
    rendered = previous = null;
  }

  function render(video, previousVideo, fade = 1) {
    const current = decode(video);
    const old = (!current || fade < 1) ? decode(previousVideo) : null;
    const mix = old && current ? Math.max(0, Math.min(1, fade)) : 1;
    if (current === rendered && old === previous && (current?.index ?? -1) === renderedIndex &&
        (old?.index ?? -1) === previousIndex && mix === fraction) return;
    if (!current && !old) {
      clear();
      return;
    }
    output.clearRect(0, 0, WIDTH, HEIGHT);
    if (old) {
      output.globalAlpha = current ? 1 - mix : 1;
      output.drawImage(old.buffer, 0, 0);
    }
    if (current) {
      output.globalCompositeOperation = old ? 'lighter' : 'source-over';
      output.globalAlpha = mix;
      output.drawImage(current.buffer, 0, 0);
    }
    output.globalCompositeOperation = 'source-over';
    output.globalAlpha = 1;
    rendered = current;
    previous = old;
    renderedIndex = current?.index ?? -1;
    previousIndex = old?.index ?? -1;
    fraction = mix;
  }

  return { render, clear };
}

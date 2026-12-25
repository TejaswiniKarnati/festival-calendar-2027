export async function readImage(source) {
  const url = source instanceof Blob ? URL.createObjectURL(source) : source;
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    if (source instanceof Blob) URL.revokeObjectURL(url);
    throw new Error('One file could not be opened as a photo. Try a JPG or PNG.');
  }
  return img;
}

// Makes a photo small enough to store and send. Phones save far bigger ones than a calendar needs.
export function toUpload(img, longest = 1280) {
  const scale = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.86);
}

// Cuts the picture to 4:3. Tall photos keep more of the top, where faces usually are.
export function fit(img, w = 1048, h = 786) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(w / iw, h / ih);
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (w - iw * scale) / 2, (h - ih * scale) * 0.22, iw * scale, ih * scale);
  return canvas;
}

// Soft bloom and pastel light, for photos the AI has not painted.
// The blur comes from shrinking and enlarging, which works in every browser.
export function dreamy(src) {
  const { width: w, height: h } = src;
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = out.getContext('2d');
  ctx.drawImage(src, 0, 0);
  let small = src;
  for (const n of [4, 16, 32, 12, 4]) {
    const next = Object.assign(document.createElement('canvas'), { width: Math.round(w / n), height: Math.round(h / n) });
    const c = next.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(small, 0, 0, next.width, next.height);
    small = next;
  }
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.36;
  ctx.drawImage(small, 0, 0, w, h);
  ctx.globalAlpha = 1;
  for (const [x, y, r, color] of [[1, 0, 0.7, '255,150,190,.4'], [0, 1, 0.65, '110,130,255,.32'], [0, 0.1, 0.4, '255,205,130,.28']]) {
    const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
    g.addColorStop(0, `rgba(${color})`);
    g.addColorStop(1, `rgba(${color.replace(/,[^,]*$/, ',0')})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  return out;
}

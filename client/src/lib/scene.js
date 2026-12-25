// A small winter evening, used as the sample photo in the frames on the home page.
let cached;
export function samplePhoto() {
  if (cached) return cached;
  const S = 540;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, S * 0.8);
  sky.addColorStop(0, '#2b2f7d'); sky.addColorStop(0.5, '#9a62b4'); sky.addColorStop(1, '#ffbfa8');
  x.fillStyle = sky; x.fillRect(0, 0, S, S);
  x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(385, 150, 46, 0, 7); x.fill();
  const hill = (color, y, a, p) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, S);
    for (let i = 0; i <= S; i += 10) x.lineTo(i, y + Math.sin(i / 90 + p) * a);
    x.lineTo(S, S); x.fill();
  };
  hill('#b9a3dc', 345, 24, 0.5);
  hill('#dfd8f5', 405, 18, 2.4);
  const pine = (px, py, s) => {
    x.fillStyle = '#2c3a6e';
    for (const [w, t, b] of [[26, -110, -66], [36, -84, -34], [46, -56, 0]]) {
      x.beginPath(); x.moveTo(px, py + t * s); x.lineTo(px + w * s, py + b * s); x.lineTo(px - w * s, py + b * s); x.fill();
    }
  };
  pine(70, 430, 1.25); pine(140, 412, 0.8); pine(480, 425, 1.1);
  hill('#f6f3ff', 462, 9, 4);
  // Two friends sharing a sparkler
  x.fillStyle = x.strokeStyle = '#33265c'; x.lineCap = 'round';
  for (const [px, s, coat] of [[262, 1, '#d8436f'], [312, 0.9, '#2f6f9f']]) {
    x.fillStyle = coat; x.beginPath(); x.roundRect(px - 17 * s, 468 - 78 * s, 34 * s, 58 * s, 14 * s); x.fill();
    x.fillStyle = '#33265c'; x.fillRect(px - 11 * s, 468 - 26 * s, 8 * s, 28 * s); x.fillRect(px + 3 * s, 468 - 26 * s, 8 * s, 28 * s);
    x.beginPath(); x.arc(px, 468 - 92 * s, 13 * s, 0, 7); x.fill();
    x.fillStyle = '#ffd166'; x.beginPath(); x.arc(px, 468 - 96 * s, 13 * s, Math.PI, 0); x.fill();
  }
  x.strokeStyle = '#d8436f'; x.lineWidth = 9; x.beginPath(); x.moveTo(248, 408); x.lineTo(222, 372); x.stroke();
  x.strokeStyle = x.fillStyle = '#ffe9a8'; x.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 30 : 46;
    x.beginPath(); x.moveTo(216 + Math.cos(a) * 8, 352 + Math.sin(a) * 8); x.lineTo(216 + Math.cos(a) * r, 352 + Math.sin(a) * r); x.stroke();
  }
  x.beginPath(); x.arc(216, 352, 9, 0, 7); x.fill();
  cached = c;
  return c;
}

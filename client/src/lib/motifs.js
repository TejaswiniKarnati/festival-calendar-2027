// The festival drawings around each month's page. All of them are drawn with plain shapes.
const TAU = Math.PI * 2;

export function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const dot = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
function at(c, x, y, angle, draw) { c.save(); c.translate(x, y); c.rotate(angle); draw(); c.restore(); }

export function glow(c, x, y, r, rgb, strength = 0.9) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${strength})`);
  g.addColorStop(0.3, `rgba(${rgb},${strength * 0.4})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function flower(c, x, y, r, outer = '#ffc61a', inner = '#f9a11b') {
  for (const [scale, color, petals] of [[1, outer, 11], [0.68, inner, 9], [0.34, outer, 6]]) {
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU + scale;
      dot(c, x + Math.cos(a) * r * scale * 0.66, y + Math.sin(a) * r * scale * 0.66, r * scale * 0.4, color);
    }
    dot(c, x, y, r * scale * 0.68, color);
  }
}

function kite(c, x, y, s, angle, a, b) {
  at(c, x, y, angle, () => {
    const poly = (color, points) => { c.fillStyle = color; c.beginPath(); points.forEach(([px, py]) => c.lineTo(px * s, py * s)); c.fill(); };
    poly(a, [[0, -1], [0.8, 0], [0, 1], [-0.8, 0]]);
    poly(b, [[0, -1], [0.8, 0], [0, 0]]);
    poly(b, [[0, 1], [-0.8, 0], [0, 0]]);
    poly(b, [[0, 0.9], [0.26, 1.3], [-0.26, 1.3]]);
  });
}

function muggu(c, x, y, r, color = '#fff') {
  at(c, x, y, 0, () => {
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = Math.max(3, r * 0.05);
    const petal = (from, to, w) => {
      c.beginPath(); c.moveTo(0, -from);
      c.bezierCurveTo(w, -from - (to - from) * 0.35, w * 0.75, -to * 0.82, 0, -to);
      c.bezierCurveTo(-w * 0.75, -to * 0.82, -w, -from - (to - from) * 0.35, 0, -from);
    };
    for (let i = 0; i < 8; i++) {
      petal(r * 0.22, r * 0.86, r * 0.34); c.stroke();
      petal(r * 0.38, r * 0.64, r * 0.1); c.fill();
      c.rotate(TAU / 16); dot(c, 0, -r * 0.92, r * 0.06, color); c.rotate(TAU / 16);
    }
    dot(c, 0, 0, r * 0.13, color);
  });
}

function leaf(c, x, y, len, angle, color, vein = 'rgba(255,255,255,.35)') {
  at(c, x, y, angle, () => {
    c.fillStyle = color;
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.26, len * 0.25, len * 0.2, len * 0.75, 0, len);
    c.bezierCurveTo(-len * 0.2, len * 0.75, -len * 0.26, len * 0.25, 0, 0); c.fill();
    c.strokeStyle = vein; c.lineWidth = 2; c.beginPath(); c.moveTo(0, len * 0.1); c.lineTo(0, len * 0.85); c.stroke();
  });
}

function garland(c, x0, x1, y, sag, r, a, b) {
  const n = Math.round((x1 - x0) / (r * 1.45));
  for (let i = 0; i <= n; i++) {
    flower(c, x0 + ((x1 - x0) * i) / n, y + Math.sin((i / n) * Math.PI) * sag, r, i % 3 ? a[0] : b[0], i % 3 ? a[1] : b[1]);
  }
}

function lotus(c, x, y, r) {
  for (const [scale, color] of [[1, '#e97ba8'], [0.72, '#f7a9c6'], [0.44, '#ffd7e5']]) {
    for (let i = -2; i <= 2; i++) leaf(c, x, y, r * scale * (1 - Math.abs(i) * 0.08), Math.PI + i * 0.52, color, 'rgba(255,255,255,.5)');
  }
}

function diya(c, x, y, s) {
  glow(c, x, y - s * 0.7, s * 2.6, '255,180,70', 0.75);
  c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(x, y - s * 1.35);
  c.bezierCurveTo(x + s * 0.42, y - s * 0.7, x + s * 0.26, y - s * 0.15, x, y - s * 0.1);
  c.bezierCurveTo(x - s * 0.26, y - s * 0.15, x - s * 0.42, y - s * 0.7, x, y - s * 1.35); c.fill();
  c.fillStyle = '#b5532a'; c.beginPath(); c.moveTo(x - s, y - s * 0.1); c.quadraticCurveTo(x, y + s * 1.1, x + s, y - s * 0.1); c.fill();
  c.fillStyle = '#e08a4a'; c.beginPath(); c.ellipse(x, y - s * 0.1, s, s * 0.17, 0, 0, TAU); c.fill();
}

function modak(c, x, y, s) {
  c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(x, y - s);
  c.bezierCurveTo(x + s * 0.25, y - s * 0.45, x + s, y - s * 0.3, x + s * 0.8, y + s * 0.45);
  c.quadraticCurveTo(x, y + s * 0.75, x - s * 0.8, y + s * 0.45);
  c.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.25, y - s * 0.45, x, y - s); c.fill();
  c.strokeStyle = '#dcae72'; c.lineWidth = Math.max(2, s * 0.05);
  for (const k of [-0.5, -0.18, 0.18, 0.5]) { c.beginPath(); c.moveTo(x, y - s * 0.9); c.quadraticCurveTo(x + s * k * 1.3, y - s * 0.2, x + s * k, y + s * 0.55); c.stroke(); }
}

function umbrella(c, x, y, r, angle, a, b) {
  at(c, x, y, angle, () => {
    c.strokeStyle = '#2b2452'; c.lineWidth = r * 0.07; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, r * 1.05); c.arc(-r * 0.14, r * 1.05, r * 0.14, 0, Math.PI); c.stroke();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? b : a;
      c.beginPath(); c.moveTo(0, -r);
      const l = -r + (i * r) / 2;
      c.quadraticCurveTo(l * 1.05, -r * 0.72, l, 0); c.quadraticCurveTo(l + r / 4, -r * 0.18, l + r / 2, 0);
      c.quadraticCurveTo((l + r / 2) * 1.05, -r * 0.72, 0, -r); c.fill();
    }
  });
}

function boat(c, x, y, s, color = '#fff') {
  c.fillStyle = color;
  c.beginPath(); c.moveTo(x - s, y - s * 0.2); c.lineTo(x + s, y - s * 0.2); c.lineTo(x + s * 0.6, y + s * 0.35); c.lineTo(x - s * 0.6, y + s * 0.35); c.fill();
  c.fillStyle = '#e3e8ff'; c.beginPath(); c.moveTo(x, y - s * 0.95); c.lineTo(x + s * 0.5, y - s * 0.2); c.lineTo(x - s * 0.5, y - s * 0.2); c.fill();
}

function pine(c, x, y, s, color) {
  c.fillStyle = color;
  for (const [w, t, b] of [[26, -110, -66], [36, -84, -34], [46, -56, 0]]) {
    c.beginPath(); c.moveTo(x, y + t * s); c.lineTo(x + w * s, y + b * s); c.lineTo(x - w * s, y + b * s); c.fill();
  }
}

function star(c, x, y, r, color, points = 5) {
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * TAU - Math.PI / 2;
    c.lineTo(x + Math.cos(a) * (i % 2 ? r * 0.45 : r), y + Math.sin(a) * (i % 2 ? r * 0.45 : r));
  }
  c.fill();
}

function valance(c, y, h, colors, W) {
  const n = 14;
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[i % colors.length];
    c.beginPath(); c.moveTo((i * W) / n, y); c.lineTo(((i + 1) * W) / n, y); c.lineTo(((i + 0.5) * W) / n, y + h); c.fill();
  }
}

const grad = (c, W, H, stops) => {
  const g = c.createLinearGradient(0, 0, 0, H);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
};

// bg is drawn behind the picture, over is drawn on top of its edges.
// The space to the right of the month's name (x 760 to 1190, y 940 to 1110) holds the main drawing.
export const THEMES = [
  { // January, Sankranti
    ink: '#fff', accent: '#00796f',
    bg(c, W, H) { grad(c, W, H, ['#0aa3a3', '#00796f']); },
    over(c) {
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(108, 190); c.bezierCurveTo(-30, 500, 70, 800, 20, 1100); c.stroke();
      kite(c, 108, 120, 92, -0.35, '#ffc61a', '#d8326b'); kite(c, 1158, 170, 66, 0.4, '#fff', '#f47b20');
      muggu(c, 1080, 1022, 88); muggu(c, 890, 1030, 58);
    },
  },
  { // February, Vasant Panchami
    ink: '#5b3600', accent: '#a65b00',
    bg(c, W, H) { grad(c, W, H, ['#ffe98f', '#ffcf3d']); },
    over(c) {
      const r = seeded(11);
      for (let i = 0; i < 34; i++) {
        const x = 700 + r() * 510; const y = 985 + r() * 60; const h = 40 + r() * 55;
        c.strokeStyle = '#5f8f2f'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 1125); c.lineTo(x, y - h * 0.3); c.stroke();
        for (const [dx, dy] of [[0, -14], [13, 0], [-13, 0], [0, 13]]) dot(c, x + dx, y - h * 0.3 + dy, 12, '#ffb400');
        dot(c, x, y - h * 0.3, 6, '#a65b00');
      }
      garland(c, 40, 1200, 62, 40, 30, ['#fff', '#ffe9b0'], ['#f59b00', '#dd7a00']);
    },
  },
  { // March, Holi
    ink: '#7a1f6b', accent: '#c2187a',
    bg(c, W, H) {
      c.fillStyle = '#fff7fb'; c.fillRect(0, 0, W, H);
      for (const [x, y, r, rgb] of [[80, 120, 420, '255,64,129'], [1180, 220, 420, '0,176,255'], [180, 1000, 380, '255,193,7'], [1060, 980, 420, '124,77,255'], [620, 60, 340, '0,200,120'], [100, 1600, 420, '0,176,255'], [1160, 1640, 420, '255,64,129']]) glow(c, x, y, r, rgb, 0.7);
    },
    over(c) {
      const r = seeded(23); const colors = ['#ff4081', '#00b0ff', '#ffc107', '#7c4dff', '#00c878'];
      for (let i = 0; i < 170; i++) {
        const [cx, cy] = [[110, 110], [1140, 150], [1000, 1010]][i % 3]; const a = r() * TAU; const d = r() ** 0.6 * 170;
        c.globalAlpha = 0.85; dot(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, 3 + r() * 11, colors[i % 5]);
      }
      c.globalAlpha = 1;
    },
  },
  { // April, Ugadi
    ink: '#1f4a1c', accent: '#2e7d32',
    bg(c, W, H) { grad(c, W, H, ['#e9f6c9', '#bfe08a']); },
    over(c) {
      c.fillStyle = '#7a4a12'; c.fillRect(0, 44, 1240, 8);
      for (let i = 0; i < 24; i++) leaf(c, 26 + i * 52, 48, 104 + (i % 3) * 14, ((i % 5) - 2) * 0.05, i % 2 ? '#3f9142' : '#2e7d32');
      for (let i = 0; i < 12; i++) flower(c, 52 + i * 104, 52, 27, i % 2 ? '#ffc61a' : '#f47b20', i % 2 ? '#f9a11b' : '#dd5412');
      // Two mangoes
      for (const [x, y, s, a] of [[930, 1030, 70, 0.3], [1075, 1022, 80, -0.25]]) at(c, x, y, a, () => {
        leaf(c, 6, -s * 0.8, s, -2, '#2e7d32'); c.fillStyle = '#ffb300'; c.beginPath(); c.ellipse(0, 0, s * 0.72, s, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(230,80,40,.4)'; c.beginPath(); c.ellipse(s * 0.24, -s * 0.24, s * 0.38, s * 0.55, 0.3, 0, TAU); c.fill();
      });
    },
  },
  { // May, Buddha Purnima
    ink: '#fff', accent: '#6b4fa8',
    bg(c, W, H) { grad(c, W, H, ['#5a4a9f', '#a184d6', '#e6c3e3']); glow(c, 1090, 90, 300, '255,246,214', 0.8); },
    over(c) { dot(c, 1130, 100, 62, '#fff6d6'); lotus(c, 890, 1088, 104); lotus(c, 1075, 1096, 140); lotus(c, 92, 940, 84); },
  },
  { // June, first rains
    ink: '#fff', accent: '#2f5f9e',
    bg(c, W, H) { grad(c, W, H, ['#35598f', '#6f9ccb']); },
    over(c, W, H) {
      const r = seeded(6); c.lineCap = 'round'; c.lineWidth = 4;
      for (let i = 0; i < 120; i++) {
        const x = r() * W; const y = r() * H; const inPicture = x > 80 && x < 1160 && y > 100 && y < 900;
        c.strokeStyle = `rgba(255,255,255,${inPicture ? 0.22 : 0.5})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 9, y + 34); c.stroke();
      }
      umbrella(c, 1010, 1015, 112, 0.2, '#ffc61a', '#d8326b'); boat(c, 1150, 1080, 46); umbrella(c, 104, 118, 84, -0.35, '#7be0c3', '#fff');
    },
  },
  { // July, Rath Yatra
    ink: '#fff', accent: '#b3261e',
    bg(c, W, H) { grad(c, W, H, ['#c62d22', '#8e1b1b']); },
    over(c, W) {
      valance(c, 40, 74, ['#ffc61a', '#1f6f5c', '#fff3d6'], W);
      c.fillStyle = '#5b1010'; c.fillRect(0, 30, W, 14);
      // The chariot
      const x = 1010; c.fillStyle = '#7a4a12'; c.fillRect(x - 105, 1056, 210, 18);
      for (const dx of [-72, 0, 72]) { dot(c, x + dx, 1090, 27, '#5b3209'); dot(c, x + dx, 1090, 18, '#ffc61a'); dot(c, x + dx, 1090, 6, '#5b3209'); }
      c.fillStyle = '#fff3d6'; for (const dx of [-80, -30, 20, 70]) c.fillRect(x + dx, 1010, 11, 48);
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#ffc61a' : '#e8472f'; const l = -100 + (i * 200) / 6;
        c.beginPath(); c.moveTo(x, 922); c.lineTo(x + l, 1014); c.lineTo(x + l + 200 / 6, 1014); c.fill();
      }
      c.fillStyle = '#ffc61a'; c.beginPath(); c.moveTo(x, 886); c.lineTo(x + 44, 900); c.lineTo(x, 914); c.fill(); c.fillRect(x - 3, 884, 6, 44);
    },
  },
  { // August, Independence Day
    ink: '#14532d', accent: '#c2560a',
    bg(c, W, H) { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff9933'; c.fillRect(0, 0, W, H * 0.3); c.fillStyle = '#138808'; c.fillRect(0, H * 0.7, W, H * 0.3); },
    over(c) {
      for (const [x, y, s, color] of [[870, 1000, 46, '#ff9933'], [965, 965, 52, '#fff'], [1062, 1000, 46, '#138808'], [84, 104, 44, '#fff'], [1160, 116, 48, '#fff'], [1120, 170, 38, '#138808']]) {
        c.strokeStyle = '#6b7280'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y + s * 1.2); c.quadraticCurveTo(x + 14, y + s * 1.8, x - 4, y + s * 2.5); c.stroke();
        c.fillStyle = color; c.strokeStyle = 'rgba(20,83,45,.35)'; c.beginPath(); c.ellipse(x, y, s, s * 1.2, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - s * 0.35, y - s * 0.45, s * 0.16, s * 0.3, 0.5, 0, TAU); c.fill();
      }
    },
  },
  { // September, Ganesh Chaturthi
    ink: '#fff', accent: '#c2410c',
    bg(c, W, H) { grad(c, W, H, ['#f0702a', '#b8330f']); },
    over(c) {
      garland(c, 30, 620, 50, 58, 30, ['#ffc61a', '#f9a11b'], ['#fff', '#ffe9b0']); garland(c, 620, 1210, 50, 58, 30, ['#ffc61a', '#f9a11b'], ['#fff', '#ffe9b0']);
      c.fillStyle = '#ffc61a'; c.beginPath(); c.ellipse(1010, 1080, 165, 22, 0, 0, TAU); c.fill();
      for (const [x, y] of [[925, 1045], [1095, 1045], [1010, 1050], [968, 985], [1052, 985]]) modak(c, x, y, 46);
      for (let i = 0; i < 5; i++) leaf(c, 62, 908, 62, (i / 5) * TAU, '#d7263d', 'rgba(120,0,20,.4)');
      dot(c, 62, 908, 11, '#ffd166');
    },
  },
  { // October, Diwali
    ink: '#ffd166', accent: '#6d28a8',
    bg(c, W, H) { grad(c, W, H, ['#22104f', '#55207f', '#7c2d72']); },
    over(c, W) {
      c.strokeStyle = '#12082e'; c.lineWidth = 6; const p = (t) => [t * W, 26 + Math.sin(t * TAU * 1.5) ** 2 * 62];
      c.beginPath(); for (let i = 0; i <= 90; i++) c.lineTo(...p(i / 90)); c.stroke();
      const rgb = ['255,209,102', '255,126,160', '125,220,255', '170,240,190'];
      for (let i = 0; i < 17; i++) { const [x, y] = p((i + 0.5) / 17); glow(c, x, y + 18, 70, rgb[i % 4]); c.fillStyle = `rgb(${rgb[i % 4]})`; c.beginPath(); c.ellipse(x, y + 18, 12, 18, 0, 0, TAU); c.fill(); }
      for (const [x, y, s] of [[850, 1070, 40], [965, 1076, 48], [1085, 1070, 40], [1180, 1080, 30]]) diya(c, x, y, s);
    },
  },
  { // November, Kartika Purnima
    ink: '#fff', accent: '#274690',
    bg(c, W, H) { grad(c, W, H, ['#0c1a45', '#1f3f85', '#3f6fb0']); glow(c, 120, 100, 300, '255,246,214', 0.7); },
    over(c, W) {
      dot(c, 104, 104, 58, '#fff6d6');
      c.strokeStyle = 'rgba(190,215,255,.45)'; c.lineWidth = 3;
      for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 740; x <= W; x += 10) c.lineTo(x, 1050 + k * 20 + Math.sin(x / 34 + k * 2) * 5); c.stroke(); }
      for (const [x, y, s] of [[820, 1072, 26], [925, 1050, 32], [1040, 1078, 38], [1160, 1052, 30]]) {
        c.fillStyle = '#2f7d4a'; c.beginPath(); c.ellipse(x, y + s * 0.55, s * 1.6, s * 0.42, 0, 0, TAU); c.fill(); diya(c, x, y, s);
      }
    },
  },
  { // December, Christmas
    ink: '#fff', accent: '#b3202c',
    bg(c, W, H) { grad(c, W, H, ['#0f4a3a', '#0b3329']); },
    over(c, W, H) {
      const r = seeded(25);
      for (let i = 0; i < 130; i++) {
        const x = r() * W; const y = r() * H; if (y > 1125 || (x < 720 && y > 925)) continue;
        dot(c, x, y, 2 + r() * 6, `rgba(255,255,255,${x > 80 && x < 1160 && y > 100 && y < 900 ? 0.5 : 0.85})`);
      }
      pine(c, 880, 1112, 1.1, '#2f8f5b'); pine(c, 1130, 1112, 1.2, '#2f8f5b'); pine(c, 1005, 1118, 1.7, '#3fae72');
      star(c, 1005, 926, 26, '#ffd166');
      for (const [x, y, k] of [[985, 1010, '#ff7ea0'], [1028, 1030, '#ffd166'], [968, 1062, '#7ddcff'], [1012, 1078, '#ff7ea0'], [1050, 1090, '#ffd166']]) dot(c, x, y, 9, k);
      for (const x of [90, 1150]) { c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 90); c.stroke(); glow(c, x, 128, 110, '255,209,102', 0.6); star(c, x, 128, 52, '#e5383b'); star(c, x, 128, 24, '#ffd166'); }
    },
  },
];

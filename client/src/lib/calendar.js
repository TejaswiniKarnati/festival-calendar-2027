import { HOLIDAYS, MONTHS, YEAR } from '../../../shared/options.js';
import { THEMES } from './motifs.js';

// One function draws the page on screen, in the thumbnails and in the PDF, so they always match.
export const PAGE = { w: 1240, h: 1754 }; // A4 shape
const PHOTO = { x: 96, y: 110, w: 1048, h: 786 };

function drawGrid(c, month, accent) {
  c.fillStyle = '#fffefb';
  c.beginPath(); c.roundRect(56, 1126, 1128, 590, 14); c.fill();
  const cell = 1064 / 7;
  const left = 88;
  const first = new Date(YEAR, month - 1, 1).getDay();
  const days = new Date(YEAR, month, 0).getDate();
  const rows = Math.ceil((first + days) / 7);
  const rowH = rows > 5 ? 62 : 74;
  const special = HOLIDAYS.filter(([m]) => m === month);

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '600 28px "Hind", sans-serif';
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d, i) => {
    c.fillStyle = i ? '#5b5d7e' : accent;
    c.fillText(d, left + (i + 0.5) * cell, 1168);
  });
  for (let d = 1; d <= days; d++) {
    const at = first + d - 1;
    const x = left + ((at % 7) + 0.5) * cell;
    const y = 1168 + 58 + Math.floor(at / 7) * rowH;
    const isSpecial = special.some(([, day]) => day === d);
    if (isSpecial) { c.fillStyle = accent; c.beginPath(); c.arc(x, y - 3, 31, 0, 7); c.fill(); }
    c.fillStyle = isSpecial ? '#fff' : at % 7 ? '#22244f' : accent;
    c.font = '600 38px "Hind", sans-serif';
    c.fillText(d, x, y);
  }

  // The festival list, in as many columns as it needs
  c.textAlign = 'left';
  const cols = special.length > 4 ? 3 : 2;
  const width = 1064 / cols;
  special.forEach(([, day, name], i) => {
    const x = left + 16 + (i % cols) * width;
    const y = (special.length > cols ? 1634 : 1652) + Math.floor(i / cols) * 40;
    c.fillStyle = accent;
    c.font = '600 28px "Hind", sans-serif';
    c.fillText(day, x, y);
    c.fillStyle = '#22244f';
    c.font = '400 28px "Hind", sans-serif';
    c.fillText(name, x + 46, y, width - 60);
  });
}

export function drawPage(canvas, month, picture, scale = 1) {
  canvas.width = Math.round(PAGE.w * scale);
  canvas.height = Math.round(PAGE.h * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  const theme = THEMES[month - 1];
  theme.bg(c, PAGE.w, PAGE.h);

  c.fillStyle = '#fffefb';
  c.shadowColor = 'rgba(15,15,50,.35)';
  c.shadowBlur = 30 * scale;
  c.shadowOffsetY = 10 * scale;
  c.fillRect(PHOTO.x - 26, PHOTO.y - 26, PHOTO.w + 52, PHOTO.h + 52);
  c.shadowColor = 'transparent';
  if (picture) c.drawImage(picture, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
  else {
    c.fillStyle = '#d9dcf2'; c.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
    c.fillStyle = '#4b4d78'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 46px "Hind", sans-serif';
    c.fillText('Your photo goes here', PAGE.w / 2, PHOTO.y + PHOTO.h / 2);
  }
  theme.over(c, PAGE.w, PAGE.h);

  c.fillStyle = theme.ink;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.font = '112px "Shrikhand", serif';
  c.fillText(MONTHS[month - 1].name, 72, 1040, 640);
  c.font = '600 38px "Hind", sans-serif';
  c.fillText(`${MONTHS[month - 1].festival}, ${YEAR}`, 78, 1096, 640);
  drawGrid(c, month, theme.accent);
}

function drawCover(canvas, name, pictures, scale) {
  canvas.width = Math.round(PAGE.w * scale);
  canvas.height = Math.round(PAGE.h * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  const g = c.createLinearGradient(0, 0, 0, PAGE.h);
  ['#141846', '#35308a', '#a4568f'].forEach((s, i) => g.addColorStop(i / 2, s));
  c.fillStyle = g;
  c.fillRect(0, 0, PAGE.w, PAGE.h);
  c.textAlign = 'center';
  c.fillStyle = '#ffd166';
  c.font = '210px "Shrikhand", serif';
  c.fillText(YEAR, PAGE.w / 2, 270);
  c.fillStyle = '#fff';
  c.font = '600 48px "Hind", sans-serif';
  c.fillText(`${name}'s year of celebrations`, PAGE.w / 2, 350, 1080);
  pictures.forEach((p, i) => {
    const x = 90 + (i % 3) * 362;
    const y = 430 + Math.floor(i / 3) * 312;
    c.fillStyle = '#fffefb'; c.fillRect(x, y, 336, 284);
    if (p) c.drawImage(p, x + 14, y + 14, 308, 231);
    c.fillStyle = '#35308a'; c.font = '600 24px "Hind", sans-serif';
    c.fillText(MONTHS[i].name, x + 168, y + 271);
  });
}

// pictures holds twelve images, January first. Missing ones may be null.
export async function savePdf(name, pictures, onStep) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const canvas = document.createElement('canvas');
  const add = () => pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
  drawCover(canvas, name, pictures, 1.4);
  add();
  for (let m = 1; m <= 12; m++) {
    onStep(m);
    await new Promise((r) => setTimeout(r)); // lets the page show progress
    drawPage(canvas, m, pictures[m - 1], 1.4);
    pdf.addPage();
    add();
  }
  pdf.save(`calendar-${YEAR}.pdf`);
}

// Canvas text ignores web fonts that have not loaded yet.
export const fontsReady = Promise.all(
  ['48px "Shrikhand"', '400 28px "Hind"', '600 28px "Hind"'].map((f) => document.fonts.load(f)),
).catch(() => {});

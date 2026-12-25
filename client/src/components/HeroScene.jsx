import { useEffect, useRef } from 'react';

const SIZE = 640;
const COLORS = ['#ffc61a', '#ff5d8f', '#38d0c3', '#ffffff', '#f47b20'];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function drawRooftops(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, SIZE);
  sky.addColorStop(0, '#1d0b33');
  sky.addColorStop(0.6, '#5a1a5e');
  sky.addColorStop(1, '#e8505b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = '#2a0d38';
  for (const [x, y, w] of [[0, 520, 150], [150, 555, 120], [270, 500, 170], [440, 545, 90], [530, 510, 110]]) {
    ctx.fillRect(x, y, w, SIZE - y);
    ctx.fillRect(x + w * 0.1, y - 14, w * 0.8, 5); // terrace railing
    for (let i = 0; i <= 6; i++) ctx.fillRect(x + w * 0.1 + (w * 0.8 * i) / 6 - 1, y - 14, 3, 14);
  }
  // Rooftop water tanks
  for (const [x, y] of [[52, 520], [548, 510]]) {
    ctx.fillRect(x, y - 50, 44, 50);
    ctx.beginPath(); ctx.ellipse(x + 22, y - 50, 22, 9, 0, 0, 7); ctx.fill();
  }
  // Friends on the middle terrace, arms up
  ctx.strokeStyle = '#2a0d38';
  ctx.lineCap = 'round';
  [[312, 1], [346, 0.86], [380, 1.05], [410, 0.72]].forEach(([x, s]) => {
    const y = 500;
    ctx.lineWidth = 9 * s;
    ctx.beginPath(); ctx.arc(x, y - 60 * s, 8 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 42 * s); ctx.stroke();
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x - 17 * s, y - 72 * s); ctx.lineTo(x, y - 42 * s); ctx.lineTo(x + 17 * s, y - 74 * s); ctx.stroke();
  });
  ctx.fillStyle = '#ffc61a';
  for (const [x, y] of [[24, 560], [104, 590], [190, 590], [300, 545], [400, 580], [470, 590], [600, 560]]) ctx.fillRect(x, y, 13, 17);
}

// Finds the points inside the digits, so sparks can spell the year.
function yearPoints() {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.font = '205px "Shrikhand", serif';
  ctx.textAlign = 'center';
  ctx.fillText('2027', SIZE / 2, 270, 560);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const points = [];
  for (let y = 0; y < SIZE; y += 9) {
    for (let x = 0; x < SIZE; x += 9) {
      if (data[(y * SIZE + x) * 4 + 3] > 128) {
        points.push({ x: x + Math.random() * 4, y: y + Math.random() * 4, p: Math.random() * 7, s: 1.6 + Math.random() * 1.9 });
      }
    }
  }
  return points;
}

// The photo inside the hero card. Tap the sky to set off a cracker.
export default function HeroScene({ lively }) {
  const ref = useRef(null);
  const sparks = useRef([]);
  const redraw = useRef(() => {});

  function explode(x, y) {
    const color = pick(COLORS);
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 190;
      sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: i % 5 ? color : '#fff' });
    }
    if (sparks.current.length > 900) sparks.current.splice(0, sparks.current.length - 900);
    redraw.current();
  }

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const background = document.createElement('canvas');
    background.width = background.height = SIZE;
    drawRooftops(background.getContext('2d'));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let points = [];
    let frame = 0;
    let visible = true;
    let before = performance.now();

    function draw(now) {
      frame = 0;
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      ctx.drawImage(background, 0, 0);
      for (const q of points) {
        const t = still ? 0.8 : 0.55 + 0.45 * Math.sin(now / 380 + q.p);
        ctx.globalAlpha = 0.35 + 0.65 * t;
        ctx.fillStyle = t > 0.8 ? '#fff6d0' : '#ffc61a';
        ctx.beginPath(); ctx.arc(q.x, q.y, q.s * (0.8 + t * 0.5), 0, 7); ctx.fill();
      }
      sparks.current = sparks.current.filter((s) => (s.life -= still ? 0.34 : dt / 1.5) > 0);
      for (const s of sparks.current) {
        if (still) { s.x += s.vx * 0.3; s.y += s.vy * 0.3; } // a single still burst
        else { s.vx *= 1 - dt; s.vy = s.vy * (1 - dt) + 95 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.7, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!still) schedule();
    }
    function schedule() { if (!frame && visible) frame = requestAnimationFrame(draw); }
    redraw.current = schedule;

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
    observer.observe(canvas);
    let gone = false;
    document.fonts.load('200px "Shrikhand"').finally(() => { if (!gone) { points = yearPoints(); schedule(); } });
    schedule();
    return () => { gone = true; cancelAnimationFrame(frame); frame = 1; observer.disconnect(); };
  }, []);

  // One welcome burst when the photo finishes developing.
  useEffect(() => { if (lively) explode(480, 130); }, [lively]);

  return (
    <canvas
      ref={ref}
      className="hero-photo"
      width={SIZE}
      height={SIZE}
      role="img"
      aria-label="Friends on a terrace at night, with 2027 written in sparks above them"
      onPointerDown={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        explode(((e.clientX - box.left) / box.width) * SIZE, ((e.clientY - box.top) / box.height) * SIZE);
      }}
    />
  );
}

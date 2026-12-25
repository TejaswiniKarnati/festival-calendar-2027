import { memo, useEffect, useRef, useState } from 'react';

const MODES = ['twinkle', 'chase', 'steady', 'off'];
const GLOWS = ['#ffd166', '#ff7ea0', '#7ddcff', '#a5f0bb', '#cdaaff'];
const LABELS = { twinkle: 'Lights: twinkling', chase: 'Lights: running', steady: 'Lights: steady', off: 'Lights: off' };
const BULBS = [[22, 25], [66, 45], [112, 57], [158, 61], [204, 57], [250, 45], [294, 25]];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Snow that drifts with the pointer, like a breeze.
function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    // Soft flakes are drawn once and stamped, which is much cheaper than blurring each one.
    const flake = document.createElement('canvas');
    flake.width = flake.height = 32;
    const f = flake.getContext('2d');
    const g = f.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    f.fillStyle = g;
    f.fillRect(0, 0, 32, 32);

    let w; let h; let flakes = []; let frame = 0; let before = performance.now(); let wind = 0; let lastX = null;
    const make = () => {
      const depth = Math.random();
      return { x: Math.random() * w, y: Math.random() * h, r: 1.6 + depth ** 3 * 8, v: 18 + depth * 52, a: 0.4 + depth * 0.5, p: Math.random() * 7 };
    };
    function draw(now) {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      wind *= 1 - dt * 1.4;
      ctx.clearRect(0, 0, w, h);
      for (const s of flakes) {
        s.y += s.v * dt;
        s.x += (Math.sin(now / 1700 + s.p) * 12 + wind * (0.4 + s.r / 8)) * dt;
        if (s.y > h + 10) { s.y = -10; s.x = Math.random() * w; }
        if (s.x > w + 10) s.x = -10; else if (s.x < -10) s.x = w + 10;
        ctx.globalAlpha = s.a;
        ctx.drawImage(flake, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
      if (!calm()) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const count = Math.min(170, Math.round((innerWidth * innerHeight) / 7500));
      if (w === innerWidth && Math.abs(innerHeight - h) < 120) return; // a phone's address bar sliding away
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
      flakes = Array.from({ length: count }, make);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    const breeze = (e) => {
      if (lastX !== null) wind = Math.max(-170, Math.min(170, wind + (e.clientX - lastX) * 0.7));
      lastX = e.clientX;
    };
    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', breeze, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', breeze);
    };
  }, []);
  return <canvas ref={ref} className="snow" />;
}

const Hills = () => (
  <svg className="hills" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice">
    <path fill="#4a3f8f" d="M0 150C180 70 330 90 520 150S880 60 1080 110s280 30 360-10v200H0z" />
    <path fill="#343577" d="M0 210c160-50 340-40 520 0s330 10 500-30 300-20 420 10v120H0z" />
    {[[70, 214, 1], [128, 205, 0.7], [330, 196, 0.85], [905, 214, 0.9], [960, 206, 1.15], [1010, 196, 0.75], [1340, 192, 1]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <path fill="#1d2257" d="M0-74 20-40H12L27-14H16L34 12h-68L-16-14h-11L-12-40h-8z" />
        <path fill="#cfd6ff" opacity=".75" d="M0-74 11-55 3-59-3-53-11-55z" />
      </g>
    ))}
    {[[610, 196], [700, 186], [792, 192]].map(([x, y]) => (
      <g key={x}>
        <path fill="#1d2257" d={`M${x} ${y}h46v34h-46z`} />
        <path fill="#dfe4ff" d={`M${x - 7} ${y + 2} ${x + 23} ${y - 22} ${x + 53} ${y + 2}z`} />
        <path fill="#ffd166" d={`M${x + 8} ${y + 10}h11v12h-11zM${x + 27} ${y + 10}h11v12h-11z`} />
      </g>
    ))}
    <path fill="#262a68" d="M0 262c240-50 460-30 720-6s480-10 720-20v64H0z" />
  </svg>
);

function StringLights({ mode }) {
  return (
    <div className={`lights lights-${mode}`}>
      {Array.from({ length: 9 }, (_, s) => (
        <svg key={s} viewBox="0 0 316 92" width="316" height="92">
          {s === 0 && (
            <defs>
              {GLOWS.map((color, i) => (
                <radialGradient id={`glow-${i}`} key={color}>
                  <stop offset="0" stopColor={color} stopOpacity=".95" />
                  <stop offset=".35" stopColor={color} stopOpacity=".35" />
                  <stop offset="1" stopColor={color} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>
          )}
          <path d="M0 6Q158 100 316 6" fill="none" stroke="#0b0f33" strokeWidth="2.500" />
          {BULBS.map(([x, y], i) => (
            <g key={x} className={`bulb bulb-${(i + s * 2) % 5}`} style={{ '--n': (i + s * 7) % 10 }}>
              <circle className="glow" cx={x} cy={y + 13} r="32" fill={`url(#glow-${(i + s * 2) % 5})`} />
              <rect x={x - 3.5} y={y - 1} width="7" height="7" rx="1.500" fill="#0b0f33" />
              <path className="glass" d={`M${x} ${y + 5}c7 3 8 14 0 21-8-7-7-18 0-21z`} />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}

// The night behind every page: sky, hills, snow and a string of lights.
export default memo(function WinterSky() {
  const [mode, setMode] = useState(calm() ? 'steady' : 'twinkle');
  return (
    <>
      <div className="sky" aria-hidden="true"><Hills /><Snow /></div>
      <div aria-hidden="true"><StringLights mode={mode} /></div>
      <button className="lights-switch" onClick={() => setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length])}>
        {LABELS[mode]}
      </button>
    </>
  );
});

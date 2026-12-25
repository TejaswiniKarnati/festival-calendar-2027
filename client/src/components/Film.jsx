import { useRef } from 'react';

// Grey film over a photo that clears as you rub it, like an instant print developing.
export default function Film({ progress, onProgress }) {
  const last = useRef(null);
  function move(e) {
    const p = last.current;
    last.current = { x: e.clientX, y: e.clientY };
    if (!p) return;
    const width = e.currentTarget.getBoundingClientRect().width;
    const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y) / width;
    onProgress((v) => Math.min(1, v + moved / 5));
  }
  if (progress >= 1) return null;
  return (
    <div className="film" style={{ opacity: 1 - progress ** 1.6 }} onPointerMove={move} onPointerLeave={() => { last.current = null; }} />
  );
}

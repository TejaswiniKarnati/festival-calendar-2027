import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MONTHS } from '../../../shared/options.js';
import HeroScene from '../components/HeroScene.jsx';
import Film from '../components/Film.jsx';
import PageCanvas from '../components/PageCanvas.jsx';
import { dreamy, fit } from '../lib/photo.js';
import { samplePhoto } from '../lib/scene.js';

const NEW_YEAR = new Date(2027, 0, 1).getTime(); // midnight where the visitor is

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.floor((NEW_YEAR - now) / 1000);
  if (left <= 0) return <p className="countdown">It's 2027. Go make some memories.</p>;
  const parts = [
    [Math.floor(left / 86400), 'days'], [Math.floor(left / 3600) % 24, 'hours'],
    [Math.floor(left / 60) % 60, 'minutes'], [left % 60, 'seconds'],
  ];
  return (
    <p className="countdown" role="timer" aria-live="off">
      {parts.map(([n, unit]) => (
        <span key={unit}><b>{String(n).padStart(2, '0')}</b> {unit}</span>
      ))}
      <span className="countdown-end">until 2027</span>
    </p>
  );
}

export default function Home() {
  const [progress, setProgress] = useState(0);
  const [sample] = useState(() => dreamy(fit(samplePhoto())));
  const done = progress >= 1;
  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <h1>Your photos, through every festival of 2027</h1>
          <p>
            Upload a photo and get a 12-page calendar. AI paints you into each month's celebration, from Sankranti
            kites to Diwali lamps. It's free, and every email gets one calendar.
          </p>
          <Link className="button button-yolk" to="/login">Make my calendar</Link>
          <Countdown />
        </div>
        <div className="hero-card-wrap">
          <div className="hero-card">
            <div className="hero-window">
              <HeroScene lively={done} />
              <Film progress={progress} onProgress={setProgress} />
            </div>
            <p className="hero-caption" aria-live="polite">
              {done ? 'Now tap the sky' : 'Rub the photo to develop it'}
            </p>
          </div>
          {!done && <button className="link-button" onClick={() => setProgress(1)}>Develop it for me</button>}
        </div>
      </section>

      <section className="frames">
        <h2>Twelve months, twelve celebrations</h2>
        <ul className="line">
          {MONTHS.map((m, i) => (
            <li key={m.name}><PageCanvas month={i + 1} picture={sample} scale={0.42} /></li>
          ))}
        </ul>
      </section>

      <section className="steps">
        <h2>How it works</h2>
        <ol>
          <li><h3>Log in with your name and email</h3><p>We send you a six-digit code. There is no password to remember.</p></li>
          <li><h3>Upload your photos</h3><p>Use one photo for the whole year, or up to twelve so every month has its own.</p></li>
          <li><h3>Paint and download</h3><p>AI redraws each photo for its festival. Download all twelve months as a PDF to print or share.</p></li>
        </ol>
        <Link className="button" to="/login">Make my calendar</Link>
      </section>
    </main>
  );
}

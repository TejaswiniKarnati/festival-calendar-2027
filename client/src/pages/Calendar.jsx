import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AI_TRIES_PER_MONTH, MONTHS, YEAR } from '../../../shared/options.js';
import { api } from '../lib/api.js';
import { savePdf } from '../lib/calendar.js';
import { dreamy, fit, readImage, toUpload } from '../lib/photo.js';
import PageCanvas from '../components/PageCanvas.jsx';

const ALL = MONTHS.map((_, i) => i + 1);
const byMonth = (pages) => Object.fromEntries(pages.map((p) => [p.month, p]));

export default function Calendar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [aiOn, setAiOn] = useState(false);
  const [pages, setPages] = useState(null); // month number to its details
  const [pictures, setPictures] = useState({}); // month number to a ready-to-draw canvas
  const [month, setMonth] = useState(1);
  const [turn, setTurn] = useState(null); // { from, forward } while a page is turning
  const [busy, setBusy] = useState(''); // upload, ai, one, pdf
  const [painting, setPainting] = useState([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const loaded = useRef({});
  const stop = useRef(false);
  const everyFile = useRef(null);
  const oneFile = useRef(null);

  const fail = useCallback((err) => {
    if (err.status === 401) navigate('/login', { replace: true });
    else setError(err.message);
  }, [navigate]);

  const loadPicture = useCallback(async (page) => {
    const key = `${page.version}-${page.hasArt}`;
    if (loaded.current[page.month] === key) return;
    loaded.current[page.month] = key;
    try {
      const img = await readImage(`/api/calendar/${page.month}/${page.hasArt ? 'art' : 'photo'}?v=${page.version}`);
      if (loaded.current[page.month] !== key) return; // a newer one is on its way
      const cut = fit(img);
      setPictures((p) => ({ ...p, [page.month]: page.hasArt ? cut : dreamy(cut) }));
    } catch {
      delete loaded.current[page.month];
      setError(`The ${MONTHS[page.month - 1].name} picture could not load. Refresh the page.`);
    }
  }, []);

  const accept = useCallback((list) => {
    setPages((p) => ({ ...p, ...byMonth(list) }));
    return Promise.all(list.map(loadPicture));
  }, [loadPicture]);

  const load = useCallback(async () => {
    const me = await api('/auth/me');
    if (!me.name) { navigate('/login', { replace: true }); return; }
    setUser(me);
    const res = await api('/calendar');
    setAiOn(res.ai);
    setPages({});
    await accept(res.pages);
  }, [accept, navigate]);
  useEffect(() => { load().catch(fail); return () => { stop.current = true; }; }, [load, fail]);
  useEffect(() => { stop.current = false; }, []);

  function goTo(next) {
    if (next < 1 || next > 12 || next === month) return;
    setTurn({ from: month, forward: next > month });
    setMonth(next);
  }

  async function upload(e, months) {
    const files = [...e.target.files].slice(0, months.length);
    e.target.value = '';
    if (!files.length) return;
    if (months.length > 1 && painted > 0 &&
        !window.confirm('New photos replace every month, including the AI pictures. Continue?')) return;
    setBusy('upload');
    setError('');
    setNote('');
    try {
      for (let i = 0; i < files.length; i++) {
        const photo = toUpload(await readImage(files[i]));
        // With fewer photos than months, they take turns through the year.
        const mine = months.filter((_, k) => k % files.length === i);
        await accept((await api('/calendar/photos', { method: 'POST', body: { photo, months: mine } })).pages);
      }
    } catch (err) { fail(err); } finally { setBusy(''); }
  }

  async function paint(months, kind) {
    setBusy(kind);
    setError('');
    setNote('');
    stop.current = false;
    const queue = [...months];
    let made = 0;
    const problems = [];
    const worker = async () => {
      while (queue.length && !stop.current) {
        const m = queue.shift();
        setPainting((p) => [...p, m]);
        try {
          await accept([(await api(`/calendar/${m}/art`, { method: 'POST' })).page]);
          made += 1;
        } catch (err) {
          if (err.status === 401) { stop.current = true; fail(err); }
          problems.push(`${MONTHS[m - 1].name}: ${err.message}`);
          if (err.status !== 422) stop.current = true; // the next one would fail for the same reason
          const res = await api('/calendar').catch(() => null);
          if (res) await accept(res.pages);
        } finally { setPainting((p) => p.filter((x) => x !== m)); }
      }
    };
    await Promise.all([worker(), worker()]); // two at a time
    if (made) setNote(made === 1 ? 'One month is painted.' : `${made} months are painted.`);
    if (problems.length) setError(problems[0]);
    setBusy('');
  }

  async function pdf() {
    setBusy('pdf');
    setError('');
    try {
      await savePdf(user.name, ALL.map((m) => pictures[m] || null), (m) => setNote(`Adding ${MONTHS[m - 1].name}`));
      setNote('Your calendar is downloaded. It prints on A4.');
    } catch { setError('The PDF could not be made. Try again, or use a computer.'); } finally { setBusy(''); }
  }

  async function removeAll() {
    if (!window.confirm('Delete all your photos and calendar pictures? This cannot be undone.')) return;
    try {
      await api('/calendar', { method: 'DELETE' });
      loaded.current = {};
      setPages({});
      setPictures({});
      setNote('Your photos are deleted.');
    } catch (err) { fail(err); }
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/'); // a full reload clears the photos from memory
  }

  if (!pages) {
    return (
      <main className="make"><div className="panel">
        {error ? <><p className="error" role="alert">{error}</p><button className="button" onClick={() => window.location.reload()}>Try again</button></>
          : <p role="status">Opening your calendar</p>}
      </div></main>
    );
  }

  const page = pages[month];
  const has = Object.keys(pages).length;
  const painted = Object.values(pages).filter((p) => p.hasArt).length;
  const toPaint = ALL.filter((m) => pages[m] && !pages[m].hasArt && pages[m].triesLeft > 0);
  const { name, festival } = MONTHS[month - 1];
  const under = turn && !turn.forward ? turn.from : month;
  const over = turn && (turn.forward ? turn.from : month);

  return (
    <main className="make">
      <div className="stage">
        <div className="wall">
          <div className="binding" aria-hidden="true" />
          <PageCanvas month={under} picture={pictures[under] || null} />
          {turn && (
            <PageCanvas key={`${turn.from}-${month}`} month={over} picture={pictures[over] || null} aria-hidden="true"
              className={turn.forward ? 'sheet sheet-away' : 'sheet sheet-back'} onAnimationEnd={() => setTurn(null)} />
          )}
          {painting.includes(month) && <p className="painting" role="status">Painting {festival}</p>}
        </div>
        <div className="turner">
          <button className="button button-yolk" disabled={month === 1} onClick={() => goTo(month - 1)}>Previous</button>
          <span aria-live="polite">{name}</span>
          <button className="button button-yolk" disabled={month === 12} onClick={() => goTo(month + 1)}>Next</button>
        </div>
      </div>

      <div className="side">
        <div className="panel">
          <h1>{user.name}'s {YEAR}</h1>

          <section>
            <h2>Your photos</h2>
            <input ref={everyFile} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e, ALL)} />
            <button className={`button upload ${has ? 'button-quiet' : ''}`} disabled={!!busy} onClick={() => everyFile.current.click()}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 16V4M6.500 9.500 12 4l5.500 5.500M4 15v5h16v-5" fill="none" stroke="currentColor" strokeWidth="2.400" /></svg>
              {busy === 'upload' ? 'Uploading' : has ? 'Upload new photos' : 'Upload photos'}
            </button>
            <p className="hint">Choose 1 to 12 photos. One photo fills the whole year, and twelve give every month its own.</p>
          </section>

          {has > 0 && (
            <section>
              <h2>Paint them for each festival</h2>
              {aiOn ? (
                <>
                  <p>AI redraws each photo as a storybook picture of that month's celebration. It takes a few minutes for the whole year.</p>
                  {busy === 'ai' ? (
                    <>
                      <progress max="12" value={painted} aria-label="Months painted" />
                      <p role="status">{painted} of 12 painted. Keep this page open.</p>
                      <button className="button button-quiet" onClick={() => { stop.current = true; }}>Stop after these</button>
                    </>
                  ) : toPaint.length > 0
                    ? <button className="button" disabled={!!busy} onClick={() => paint(toPaint, 'ai')}>{painted ? `Paint the other ${toPaint.length}` : 'Paint my calendar'}</button>
                    : <p className="hint">{painted === has ? 'Every month is painted.' : 'The AI pictures for these months are used up.'}</p>}
                  <p className="hint">Your photos are sent to Google's AI to be painted. Only use photos of people who are happy with that.</p>
                </>
              ) : <p>AI painting is not switched on yet. Your calendar already has a festival design for every month.</p>}
            </section>
          )}

          <section>
            <h2>{name}, {festival}</h2>
            <input ref={oneFile} type="file" accept="image/*" hidden onChange={(e) => upload(e, [month])} />
            <div className="row">
              <button className="button button-quiet" disabled={!!busy} onClick={() => oneFile.current.click()}>
                {page ? `Change ${name}'s photo` : `Upload a photo for ${name}`}
              </button>
              {aiOn && page && page.triesLeft > 0 && (
                <button className="button button-quiet" disabled={!!busy} onClick={() => paint([month], 'one')}>
                  {busy === 'one' ? 'Painting' : page.hasArt ? 'Paint it again' : `Paint only ${name}`}
                </button>
              )}
            </div>
            {aiOn && page && <p className="hint">{page.triesLeft} of {AI_TRIES_PER_MONTH} AI pictures left for {name}.</p>}
          </section>

          <nav className="months" aria-label="Months">
            {ALL.map((m) => (
              <button key={m} aria-current={m === month ? 'page' : undefined} onClick={() => goTo(m)}
                aria-label={`${MONTHS[m - 1].name}${pages[m]?.hasArt ? ', painted' : ''}`}>
                {MONTHS[m - 1].name.slice(0, 3)}{pages[m]?.hasArt && <i />}
              </button>
            ))}
          </nav>

          {error && <p className="error" role="alert">{error}</p>}
          <p role="status">{note}</p>
          <button className="button" disabled={!has || !!busy} onClick={pdf}>{busy === 'pdf' ? 'Making the PDF' : 'Download calendar (PDF)'}</button>
        </div>
        <p className="account">
          Logged in as {user.email}. <button className="link-button" onClick={logout}>Log out</button>
          {has > 0 && <> <button className="link-button" disabled={!!busy} onClick={removeAll}>Delete my photos</button></>}
          {user.admin && <> <Link className="link-button" to="/admin">Owner page</Link></>}
        </p>
      </div>
    </main>
  );
}

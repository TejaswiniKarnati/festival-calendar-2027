import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LIMITS } from '../../../shared/options.js';
import { api } from '../lib/api.js';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState('email');
  const [devCode, setDevCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onLogin = () => navigate('/calendar', { replace: true });
  // Someone already logged in goes straight to their calendar.
  useEffect(() => {
    api('/auth/me').then((me) => { if (me.name) onLogin(); else setStep('name'); }, () => {});
  }, []);

  async function run(task) {
    setBusy(true);
    setError('');
    try { await task(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const sendCode = () => run(async () => {
    const res = await api('/auth/code', { method: 'POST', body: { email } });
    setCode('');
    setDevCode(res.devCode || '');
    setStep('code');
  });
  const verify = () => run(async () => {
    const user = await api('/auth/verify', { method: 'POST', body: { email, code } });
    if (user.name) onLogin(); else setStep('name'); // first visit
  });
  const saveName = () => run(async () => {
    await api('/auth/me', { method: 'PUT', body: { name } });
    onLogin();
  });
  const submit = { email: sendCode, code: verify, name: saveName }[step];

  return (
    <main className="login-page">
    <form className="panel login" onSubmit={(e) => { e.preventDefault(); if (!busy) submit(); }}>
      {step === 'email' && (
        <>
          <h1>Log in to start</h1>
          <p>Each email gets one calendar. It's saved, so you can come back to it.</p>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required autoFocus value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          <button className="button" disabled={busy}>{busy ? 'Sending code' : 'Send code'}</button>
        </>
      )}
      {step === 'code' && (
        <>
          <h1>Check your email</h1>
          <p>We sent a six-digit code to <strong>{email}</strong>. It works for 10 minutes.</p>
          {devCode && <p className="dev-note">Test mode, no email sent. Your code is <strong>{devCode}</strong>.</p>}
          <label htmlFor="code">Code</label>
          <input id="code" className="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
            title="Six digits" required autoFocus value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <button className="button" disabled={busy}>{busy ? 'Logging in' : 'Log in'}</button>
          <div className="row">
            <button type="button" className="link-button" disabled={busy} onClick={sendCode}>Send a new code</button>
            <button type="button" className="link-button" onClick={() => { setStep('email'); setError(''); }}>Use another email</button>
          </div>
        </>
      )}
      {step === 'name' && (
        <>
          <h1>What's your name?</h1>
          <p>It goes on the cover of your calendar.</p>
          <label htmlFor="name">Name</label>
          <input id="name" autoComplete="name" required autoFocus maxLength={LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="button" disabled={busy}>{busy ? 'Saving' : 'Start my calendar'}</button>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </form>
    </main>
  );
}

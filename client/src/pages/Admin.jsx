import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';

const when = (d) => d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { api('/admin').then(setData, setError); }, []);

  if (!data) {
    return (
      <main className="admin"><div className="panel">
        <h1>Owner page</h1>
        {error ? <p className="error" role="alert">{error.message}</p> : <p role="status">Loading</p>}
        {error?.status === 401 && <Link className="button" to="/login">Log in</Link>}
      </div></main>
    );
  }
  return (
    <main className="admin">
      <div className="panel">
        <h1>User logins</h1>
        <p>{data.users.length} {data.users.length === 1 ? 'person has' : 'people have'} logged in. AI pictures today: {data.ai ? `${data.today} of ${data.dailyLimit}` : 'AI is off'}.</p>
        <a className="button" href="/api/admin/users.csv" download>Download user login file</a>
        <div className="table"><table>
          <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Last login</th><th>Photos</th><th>Painted</th></tr></thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id}><td>{u.name || 'Not given'}</td><td>{u.email}</td><td>{when(u.joined)}</td><td>{when(u.lastLogin)}</td><td>{u.months}</td><td>{u.painted}</td></tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </main>
  );
}

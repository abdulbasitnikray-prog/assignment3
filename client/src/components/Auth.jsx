import { useState } from 'react';
import { api, setToken, errorText } from '../api.js';
import Status from './Status.jsx';

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setMsg({ kind: 'loading', text: 'Please wait...' });
    try {
      const body = mode === 'login' ? { email: f.email, password: f.password } : f;
      const { token, user } = await api('POST', `/auth/${mode}`, body);
      setToken(token); onAuth(user);
    } catch (err) { setMsg({ kind: 'error', text: errorText(err) }); }
  }
  return (
    <section id="account" aria-labelledby="h-account">
      <h2 id="h-account">{mode === 'login' ? 'Log in' : 'Create an account'}</h2>
      <form onSubmit={submit}>
        {mode === 'register' && <div className="field"><label htmlFor="a-name">Name</label><input id="a-name" required minLength="2" maxLength="60" autoComplete="name" value={f.name} onChange={set('name')} /></div>}
        <div className="field"><label htmlFor="a-email">Email</label><input id="a-email" type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></div>
        <div className="field"><label htmlFor="a-pw">Password</label><input id="a-pw" type="password" required minLength="8" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} /></div>
        <button type="submit">{mode === 'login' ? 'Log in' : 'Register'}</button>
        <button type="button" className="secondary" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMsg(null); }}>
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Log in'}
        </button>
      </form>
      {msg && <Status kind={msg.kind}>{msg.text}</Status>}
      <p>Password: 8+ characters with a letter and a number.</p>
    </section>
  );
}

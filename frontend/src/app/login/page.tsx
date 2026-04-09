'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { setAuth, getUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = getUser();
    if (user) router.replace(user.role === 'admin' ? '/dashboard/tasks' : '/dashboard/my-tasks');
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.access_token, data.user);
      router.replace(data.user.role === 'admin' ? '/dashboard/tasks' : '/dashboard/my-tasks');
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'user') => {
    if (role === 'admin') { setEmail('admin@taskmanager.com'); setPassword('admin123'); }
    else { setEmail('john@taskmanager.com'); setPassword('user123'); }
    setError('');
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-base)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      {/* Background glow */}
      <div style={{ position:'fixed', top:'20%', left:'50%', transform:'translateX(-50%)', width:600, height:600, background:'radial-gradient(circle, rgba(97,113,246,0.08) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:420 }} className="animate-slide-up">
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:52, height:52, background:'var(--accent-muted)', borderRadius:14, border:'1px solid rgba(97,113,246,0.3)', marginBottom:'1rem' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 11l3 3L22 4" stroke="#6171f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="#6171f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 style={{ fontSize:'1.75rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>TaskFlow</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>Sign in to your workspace</p>
        </div>

        {/* Quick fill buttons */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem', marginBottom:'1.5rem' }}>
          <button onClick={() => fillDemo('admin')} className="btn-ghost" style={{ justifyContent:'center', fontSize:'0.8125rem' }}>
            <span style={{ fontSize:'0.75rem' }}>🔑</span> Demo Admin
          </button>
          <button onClick={() => fillDemo('user')} className="btn-ghost" style={{ justifyContent:'center', fontSize:'0.8125rem' }}>
            <span style={{ fontSize:'0.75rem' }}>👤</span> Demo User
          </button>
        </div>

        <div className="glass-card" style={{ padding:'1.75rem' }}>
          <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            <div>
              <label className="label">Email address</label>
              <input
                className="input-field"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                className="input-field"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{ background:'var(--danger-muted)', border:'1px solid rgba(248,113,113,0.25)', borderRadius:8, padding:'0.625rem 0.875rem', color:'var(--danger)', fontSize:'0.8125rem' }}>
                {error}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading} style={{ justifyContent:'center', padding:'0.75rem' }}>
              {loading ? <span className="animate-spin" style={{ display:'inline-block', width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%' }} /> : 'Sign In'}
            </button>
          </form>
        </div>

        <div style={{ marginTop:'1.25rem', padding:'1rem', background:'var(--bg-surface)', border:'1px solid var(--border)', borderRadius:10, fontSize:'0.8rem', color:'var(--text-muted)' }}>
          <div style={{ fontWeight:600, color:'var(--text-secondary)', marginBottom:'0.5rem' }}>Demo Credentials</div>
          <div>Admin: <span style={{ color:'var(--text-primary)', fontFamily:'var(--font-mono)' }}>admin@taskmanager.com</span> / <span style={{ color:'var(--text-primary)', fontFamily:'var(--font-mono)' }}>admin123</span></div>
          <div style={{ marginTop:'0.25rem' }}>User: <span style={{ color:'var(--text-primary)', fontFamily:'var(--font-mono)' }}>john@taskmanager.com</span> / <span style={{ color:'var(--text-primary)', fontFamily:'var(--font-mono)' }}>user123</span></div>
        </div>
      </div>
    </div>
  );
}

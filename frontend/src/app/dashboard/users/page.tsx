'use client';
import { useState, useEffect } from 'react';
import { User } from '@/types';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { format } from 'date-fns';

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getUser();
    if (user?.role !== 'admin') { router.replace('/dashboard/my-tasks'); return; }
    api.get('/users').then(({ data }) => setUsers(data)).catch(() => {}).finally(() => setLoading(false));
  }, [router]);

  return (
    <div style={{ padding:'2rem', maxWidth:900, margin:'0 auto' }} className="animate-fade-in">
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>Users</h1>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>All registered users in the system</p>
      </div>

      <div className="glass-card" style={{ overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'3rem', textAlign:'center' }}>
            <div style={{ width:32, height:32, border:'3px solid var(--accent)', borderTopColor:'transparent', borderRadius:'50%', margin:'0 auto' }} className="animate-spin" />
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--border)' }}>
                {['User', 'Email', 'Role', 'Joined'].map(h => (
                  <th key={h} style={{ padding:'0.875rem 1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} style={{ borderBottom:'1px solid var(--border)', transition:'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-raised)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', background: user.role === 'admin' ? 'var(--accent-muted)' : 'var(--success-muted)', border:`1px solid ${user.role === 'admin' ? 'rgba(97,113,246,0.3)' : 'rgba(52,211,153,0.3)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.875rem', fontWeight:700, color: user.role === 'admin' ? 'var(--accent)' : 'var(--success)', flexShrink:0 }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight:600, color:'var(--text-primary)', fontSize:'0.875rem' }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding:'1rem 1.25rem', fontSize:'0.875rem', color:'var(--text-secondary)', fontFamily:'var(--font-mono)' }}>{user.email}</td>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <span style={{
                      display:'inline-block', padding:'2px 10px', borderRadius:20, fontSize:'0.75rem', fontWeight:600,
                      ...(user.role === 'admin'
                        ? { background:'var(--accent-muted)', color:'var(--accent)', border:'1px solid rgba(97,113,246,0.25)' }
                        : { background:'var(--success-muted)', color:'var(--success)', border:'1px solid rgba(52,211,153,0.25)' })
                    }}>{user.role}</span>
                  </td>
                  <td style={{ padding:'1rem 1.25rem', fontSize:'0.8125rem', color:'var(--text-muted)' }}>
                    {user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

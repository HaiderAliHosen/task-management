'use client';
import { useState, useEffect, useCallback } from 'react';
import { AuditLog, AuditAction } from '@/types';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { format } from 'date-fns';

const actionConfig: Record<AuditAction, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  TASK_CREATED: { label: 'Created', color: 'var(--success)', bg: 'var(--success-muted)',
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
  TASK_UPDATED: { label: 'Updated', color: 'var(--info)', bg: 'var(--info-muted)',
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4z"/></svg> },
  TASK_DELETED: { label: 'Deleted', color: 'var(--danger)', bg: 'var(--danger-muted)',
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg> },
  STATUS_CHANGED: { label: 'Status', color: 'var(--warning)', bg: 'var(--warning-muted)',
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg> },
  ASSIGNMENT_CHANGED: { label: 'Assigned', color: '#c084fc', bg: 'rgba(192,132,252,0.12)',
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
};

function buildDescription(log: AuditLog): string {
  const m = log.metadata;
  switch (log.action) {
    case 'TASK_CREATED': return `Task "${log.taskTitle}" was created`;
    case 'TASK_UPDATED': return `Task "${log.taskTitle}" was updated`;
    case 'TASK_DELETED': return `Task "${log.taskTitle}" was deleted`;
    case 'STATUS_CHANGED': return `Status changed from ${m?.from} → ${m?.to}`;
    case 'ASSIGNMENT_CHANGED': return m?.to ? `Assigned to user` : `Unassigned from user`;
    default: return log.action;
  }
}

export default function AuditLogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const user = getUser();
    if (user?.role !== 'admin') router.replace('/dashboard/my-tasks');
  }, [router]);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/audit-logs'); setLogs(data); }
    catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const filtered = logs.filter(l => {
    const matchAction = !filterAction || l.action === filterAction;
    const matchSearch = !search ||
      l.taskTitle?.toLowerCase().includes(search.toLowerCase()) ||
      l.actor?.name?.toLowerCase().includes(search.toLowerCase());
    return matchAction && matchSearch;
  });

  return (
    <div style={{ padding:'2rem', maxWidth:1100, margin:'0 auto' }} className="animate-fade-in">
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>Audit Logs</h1>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>Complete history of all task actions</p>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input className="input-field" style={{ paddingLeft:38 }} placeholder="Search by task or user..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field" style={{ width:'auto', minWidth:160 }} value={filterAction} onChange={e => setFilterAction(e.target.value)}>
          <option value="">All Actions</option>
          {Object.entries(actionConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button onClick={fetchLogs} className="btn-ghost" style={{ whiteSpace:'nowrap' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
          Refresh
        </button>
      </div>

      <div className="glass-card" style={{ overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'3rem', textAlign:'center' }}>
            <div style={{ width:32, height:32, border:'3px solid var(--accent)', borderTopColor:'transparent', borderRadius:'50%', margin:'0 auto' }} className="animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'3rem', textAlign:'center', color:'var(--text-muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin:'0 auto 1rem', display:'block', opacity:0.4 }}>
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            <p style={{ fontWeight:500 }}>No audit logs found</p>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--border)' }}>
                {['Timestamp', 'Actor', 'Action', 'Task', 'Details'].map(h => (
                  <th key={h} style={{ padding:'0.875rem 1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => {
                const cfg = actionConfig[log.action];
                return (
                  <tr key={log.id} style={{ borderBottom:'1px solid var(--border)', transition:'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-raised)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding:'0.875rem 1.25rem', fontSize:'0.8125rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', whiteSpace:'nowrap' }}>
                      {format(new Date(log.createdAt), 'MMM d, HH:mm:ss')}
                    </td>
                    <td style={{ padding:'0.875rem 1.25rem' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                        <div style={{ width:26, height:26, borderRadius:'50%', background:'var(--accent-muted)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6875rem', fontWeight:700, color:'var(--accent)', flexShrink:0 }}>
                          {log.actor?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div style={{ fontSize:'0.8125rem', fontWeight:600, color:'var(--text-primary)' }}>{log.actor?.name || 'Unknown'}</div>
                          <div style={{ fontSize:'0.6875rem', color:'var(--text-muted)' }}>{log.actor?.role}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'0.875rem 1.25rem' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', padding:'3px 10px', borderRadius:20, fontSize:'0.75rem', fontWeight:600, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}33` }}>
                        {cfg.icon}{cfg.label}
                      </span>
                    </td>
                    <td style={{ padding:'0.875rem 1.25rem', fontSize:'0.875rem', color:'var(--text-secondary)', maxWidth:180 }}>
                      <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'block' }}>
                        {log.taskTitle || <span style={{ color:'var(--text-muted)' }}>—</span>}
                      </span>
                    </td>
                    <td style={{ padding:'0.875rem 1.25rem', fontSize:'0.8125rem', color:'var(--text-secondary)', maxWidth:280 }}>
                      <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'block' }}>
                        {buildDescription(log)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

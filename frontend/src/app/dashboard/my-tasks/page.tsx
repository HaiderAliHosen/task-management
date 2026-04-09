'use client';
import { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus } from '@/types';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import StatusBadge from '@/components/ui/StatusBadge';
import { format } from 'date-fns';

const statuses: TaskStatus[] = ['PENDING', 'PROCESSING', 'DONE'];
const statusLabels: Record<TaskStatus, string> = { PENDING: 'Pending', PROCESSING: 'In Progress', DONE: 'Done' };

export default function MyTasksPage() {
  const user = getUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/tasks/my-tasks'); setTasks(data); }
    catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    setUpdating(taskId);
    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
    } catch {} finally { setUpdating(null); }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'PENDING').length,
    processing: tasks.filter(t => t.status === 'PROCESSING').length,
    done: tasks.filter(t => t.status === 'DONE').length,
  };

  return (
    <div style={{ padding:'2rem', maxWidth:960, margin:'0 auto' }} className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>
          My Tasks
        </h1>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>
          Welcome back, <span style={{ color:'var(--text-primary)', fontWeight:600 }}>{user?.name}</span>
        </p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'1rem', marginBottom:'2rem' }}>
        {[
          { label:'Total', value:stats.total, color:'var(--accent)' },
          { label:'Pending', value:stats.pending, color:'var(--warning)' },
          { label:'In Progress', value:stats.processing, color:'var(--info)' },
          { label:'Done', value:stats.done, color:'var(--success)' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding:'1rem 1.25rem' }}>
            <div style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.5rem' }}>{s.label}</div>
            <div style={{ fontSize:'1.75rem', fontWeight:800, color:s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tasks */}
      {loading ? (
        <div style={{ padding:'3rem', textAlign:'center' }}>
          <div style={{ width:32, height:32, border:'3px solid var(--accent)', borderTopColor:'transparent', borderRadius:'50%', margin:'0 auto' }} className="animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-card" style={{ padding:'4rem', textAlign:'center', color:'var(--text-muted)' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin:'0 auto 1.25rem', display:'block', opacity:0.3 }}>
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
          <p style={{ fontWeight:600, fontSize:'1rem', color:'var(--text-secondary)' }}>No tasks assigned yet</p>
          <p style={{ fontSize:'0.875rem', marginTop:'0.375rem' }}>Your assigned tasks will appear here</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {tasks.map((task, i) => (
            <div key={task.id} className="glass-card animate-slide-up" style={{ padding:'1.25rem 1.5rem', animationDelay:`${i*40}ms`, transition:'border-color 0.2s', cursor:'pointer', borderColor: expanded === task.id ? 'var(--border-light)' : undefined }}
              onClick={() => setExpanded(expanded === task.id ? null : task.id)}>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
                {/* Status indicator dot */}
                <div style={{ width:8, height:8, borderRadius:'50%', flexShrink:0, background: task.status === 'DONE' ? 'var(--success)' : task.status === 'PROCESSING' ? 'var(--info)' : 'var(--warning)' }} />

                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:'0.9375rem' }}>{task.title}</div>
                  {task.description && expanded !== task.id && (
                    <div style={{ color:'var(--text-muted)', fontSize:'0.8125rem', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {task.description}
                    </div>
                  )}
                </div>

                <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexShrink:0 }}>
                  <StatusBadge status={task.status} />
                  <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
                    {format(new Date(task.updatedAt), 'MMM d')}
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ transform: expanded === task.id ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </div>

              {/* Expanded view */}
              {expanded === task.id && (
                <div style={{ marginTop:'1.25rem', paddingTop:'1.25rem', borderTop:'1px solid var(--border)', animationDelay:'0ms' }} className="animate-fade-in" onClick={e => e.stopPropagation()}>
                  {task.description && (
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', lineHeight:1.6, marginBottom:'1.25rem' }}>{task.description}</p>
                  )}
                  <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
                    <div>
                      <label className="label" style={{ marginBottom:'0.375rem' }}>Update Status</label>
                      <div style={{ display:'flex', gap:'0.5rem' }}>
                        {statuses.map(s => (
                          <button key={s} onClick={() => handleStatusChange(task.id, s)}
                            disabled={task.status === s || updating === task.id}
                            style={{
                              padding:'0.4rem 0.875rem', borderRadius:8, fontSize:'0.8125rem', fontWeight:600, cursor: task.status === s ? 'default' : 'pointer',
                              border: task.status === s ? '2px solid var(--accent)' : '1px solid var(--border)',
                              background: task.status === s ? 'var(--accent-muted)' : 'var(--bg-raised)',
                              color: task.status === s ? 'var(--accent)' : 'var(--text-secondary)',
                              transition:'all 0.15s', opacity: updating === task.id && task.status !== s ? 0.6 : 1,
                            }}>
                            {updating === task.id && task.status !== s ? '...' : statusLabels[s]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginLeft:'auto', fontSize:'0.75rem', color:'var(--text-muted)' }}>
                      Created {format(new Date(task.createdAt), 'MMM d, yyyy HH:mm')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

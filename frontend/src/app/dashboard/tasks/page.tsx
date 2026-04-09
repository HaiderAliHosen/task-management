'use client';
import { useState, useEffect, useCallback } from 'react';
import { Task, User } from '@/types';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/ui/StatusBadge';
import TaskModal from '@/components/tasks/TaskModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { format } from 'date-fns';

export default function AdminTasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const user = getUser();
    if (user?.role !== 'admin') router.replace('/dashboard/my-tasks');
  }, [router]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tasksRes, usersRes] = await Promise.all([api.get('/tasks'), api.get('/users/assignable')]);
      setTasks(tasksRes.data);
      setUsers(usersRes.data);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTask) return;
    setDeleting(true);
    try { await api.delete(`/tasks/${deleteTask.id}`); setDeleteTask(null); fetchData(); }
    catch {} finally { setDeleting(false); }
  };

  const filtered = tasks.filter(t => {
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'PENDING').length,
    processing: tasks.filter(t => t.status === 'PROCESSING').length,
    done: tasks.filter(t => t.status === 'DONE').length,
  };

  return (
    <div style={{ padding:'2rem', maxWidth:1200, margin:'0 auto' }} className="animate-fade-in">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'2rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>Task Management</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>Create, assign and manage all tasks</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Task
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'1rem', marginBottom:'1.75rem' }}>
        {[
          { label:'Total Tasks', value:stats.total, color:'var(--accent)', bg:'var(--accent-muted)' },
          { label:'Pending', value:stats.pending, color:'var(--warning)', bg:'var(--warning-muted)' },
          { label:'In Progress', value:stats.processing, color:'var(--info)', bg:'var(--info-muted)' },
          { label:'Done', value:stats.done, color:'var(--success)', bg:'var(--success-muted)' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding:'1rem 1.25rem' }}>
            <div style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.5rem' }}>{s.label}</div>
            <div style={{ fontSize:'1.75rem', fontWeight:800, color:s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input className="input-field" style={{ paddingLeft:38 }} placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field" style={{ width:'auto', minWidth:140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'3rem', textAlign:'center' }}>
            <div style={{ width:32, height:32, border:'3px solid var(--accent)', borderTopColor:'transparent', borderRadius:'50%', margin:'0 auto' }} className="animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'3rem', textAlign:'center', color:'var(--text-muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin:'0 auto 1rem', display:'block', opacity:0.4 }}>
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
            <p style={{ fontWeight:500 }}>{search || filterStatus ? 'No tasks match your filters' : 'No tasks yet'}</p>
            {!search && !filterStatus && <p style={{ fontSize:'0.8125rem', marginTop:'0.25rem' }}>Click "New Task" to create one</p>}
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--border)' }}>
                {['Title', 'Status', 'Assignee', 'Created', 'Actions'].map(h => (
                  <th key={h} style={{ padding:'0.875rem 1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((task, i) => (
                <tr key={task.id} style={{ borderBottom:'1px solid var(--border)', transition:'background 0.15s', animationDelay:`${i*30}ms` }}
                  className="animate-fade-in"
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-raised)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:'0.875rem' }}>{task.title}</div>
                    {task.description && <div style={{ color:'var(--text-muted)', fontSize:'0.75rem', marginTop:2, maxWidth:300, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{task.description}</div>}
                  </td>
                  <td style={{ padding:'1rem 1.25rem' }}><StatusBadge status={task.status} /></td>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    {task.assignedUser ? (
                      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                        <div style={{ width:26, height:26, borderRadius:'50%', background:'var(--accent-muted)', border:'1px solid rgba(97,113,246,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6875rem', fontWeight:700, color:'var(--accent)' }}>
                          {task.assignedUser.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize:'0.875rem', color:'var(--text-secondary)' }}>{task.assignedUser.name}</span>
                      </div>
                    ) : <span style={{ color:'var(--text-muted)', fontSize:'0.8125rem' }}>Unassigned</span>}
                  </td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-muted)', fontSize:'0.8125rem' }}>
                    {format(new Date(task.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <div style={{ display:'flex', gap:'0.5rem' }}>
                      <button onClick={() => setEditTask(task)} className="btn-ghost" style={{ padding:'0.375rem 0.75rem', fontSize:'0.8125rem' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        Edit
                      </button>
                      <button onClick={() => setDeleteTask(task)} className="btn-danger" style={{ padding:'0.375rem 0.75rem', fontSize:'0.8125rem' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && <TaskModal users={users} onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); fetchData(); }} />}
      {editTask && <TaskModal task={editTask} users={users} onClose={() => setEditTask(null)} onSaved={() => { setEditTask(null); fetchData(); }} />}
      {deleteTask && <ConfirmModal title="Delete Task" message={`Are you sure you want to delete "${deleteTask.title}"? This action cannot be undone.`} onConfirm={handleDelete} onClose={() => setDeleteTask(null)} loading={deleting} />}
    </div>
  );
}

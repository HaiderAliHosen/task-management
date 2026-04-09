'use client';
import { useState, useEffect } from 'react';
import { Task, User, TaskStatus } from '@/types';
import api from '@/lib/api';

interface Props {
  task?: Task | null;
  users: User[];
  onClose: () => void;
  onSaved: () => void;
}

const statuses: TaskStatus[] = ['PENDING', 'PROCESSING', 'DONE'];
const statusLabels: Record<TaskStatus, string> = { PENDING: 'Pending', PROCESSING: 'In Progress', DONE: 'Done' };

export default function TaskModal({ task, users, onClose, onSaved }: Props) {
  const isEdit = !!task;
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState<TaskStatus>(task?.status || 'PENDING');
  const [assignedUserId, setAssignedUserId] = useState(task?.assignedUserId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true); setError('');
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        assignedUserId: assignedUserId || undefined,
      };
      if (isEdit) await api.patch(`/tasks/${task!.id}`, payload);
      else await api.post('/tasks', payload);
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdrop}>
      <div className="modal-box">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
          <h2 style={{ fontSize:'1.125rem', fontWeight:700, color:'var(--text-primary)' }}>
            {isEdit ? 'Edit Task' : 'Create Task'}
          </h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:4, borderRadius:6, transition:'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div>
            <label className="label">Title <span style={{ color:'var(--danger)' }}>*</span></label>
            <input className="input-field" value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title..." />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)}
              placeholder="Optional description..." rows={3} style={{ resize:'vertical', minHeight:80 }} />
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
                {statuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select className="input-field" value={assignedUserId} onChange={e => setAssignedUserId(e.target.value)}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>

          {error && (
            <div style={{ background:'var(--danger-muted)', border:'1px solid rgba(248,113,113,0.25)', borderRadius:8, padding:'0.5rem 0.75rem', color:'var(--danger)', fontSize:'0.8125rem' }}>{error}</div>
          )}

          <div style={{ display:'flex', gap:'0.625rem', justifyContent:'flex-end', marginTop:'0.5rem' }}>
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="animate-spin" style={{ display:'inline-block', width:14, height:14, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%' }} /> : null}
              {isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

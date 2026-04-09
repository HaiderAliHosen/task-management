'use client';

interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
}

export default function ConfirmModal({ title, message, onConfirm, onClose, loading }: Props) {
  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth: 420 }}>
        <div style={{ display:'flex', alignItems:'flex-start', gap:'1rem', marginBottom:'1.5rem' }}>
          <div style={{ width:40, height:40, borderRadius:10, background:'var(--danger-muted)', border:'1px solid rgba(248,113,113,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
          </div>
          <div>
            <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'0.375rem' }}>{title}</h3>
            <p style={{ fontSize:'0.875rem', color:'var(--text-secondary)', lineHeight:1.5 }}>{message}</p>
          </div>
        </div>
        <div style={{ display:'flex', gap:'0.625rem', justifyContent:'flex-end' }}>
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={onConfirm} className="btn-danger" disabled={loading}>
            {loading ? <span className="animate-spin" style={{ display:'inline-block', width:14, height:14, border:'2px solid rgba(248,113,113,0.3)', borderTopColor:'var(--danger)', borderRadius:'50%' }} /> : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

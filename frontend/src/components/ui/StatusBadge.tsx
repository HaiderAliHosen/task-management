import { TaskStatus } from '@/types';

const labels: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  PROCESSING: 'In Progress',
  DONE: 'Done',
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`status-${status.toLowerCase()}`} style={{
      display: 'inline-block', padding: '2px 10px',
      borderRadius: 20, fontSize: '0.75rem', fontWeight: 600,
    }}>
      {labels[status]}
    </span>
  );
}

export type Role = 'admin' | 'user';
export type TaskStatus = 'PENDING' | 'PROCESSING' | 'DONE';
export type AuditAction =
  | 'TASK_CREATED'
  | 'TASK_UPDATED'
  | 'TASK_DELETED'
  | 'STATUS_CHANGED'
  | 'ASSIGNMENT_CHANGED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignedUserId?: string;
  assignedUser?: User;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actor?: User;
  action: AuditAction;
  taskId?: string;
  taskTitle?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

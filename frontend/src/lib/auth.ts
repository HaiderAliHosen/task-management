import Cookies from 'js-cookie';
import { User } from '@/types';

export function getToken(): string | undefined {
  return Cookies.get('token');
}

export function getUser(): User | null {
  const raw = Cookies.get('user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function setAuth(token: string, user: User) {
  Cookies.set('token', token, { expires: 1 });
  Cookies.set('user', JSON.stringify(user), { expires: 1 });
}

export function clearAuth() {
  Cookies.remove('token');
  Cookies.remove('user');
}

export function isAdmin(user: User | null): boolean {
  return user?.role === 'admin';
}

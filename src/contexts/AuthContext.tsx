import { createContext, useState, type ReactNode } from 'react';
import type { Role, User } from '../types/models';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { name: string; email: string; password: string; role: Role }) => Promise<boolean>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('cfit_user');
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const candidate = value as Partial<User>;
    if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string' || typeof candidate.email !== 'string') return null;
    if (candidate.role !== 'customer' && candidate.role !== 'administrator') return null;
    if (candidate.status !== 'Active' && candidate.status !== 'Inactive') return null;
    if (typeof candidate.registeredAt !== 'string') return null;
    return candidate as User;
  } catch {
    localStorage.removeItem('cfit_user');
    return null;
  }
}

function persistUser(user: User | null): void {
  if (user) localStorage.setItem('cfit_user', JSON.stringify(user));
  else localStorage.removeItem('cfit_user');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser);

  const login = async (email: string, _password: string): Promise<boolean> => {
    const role: Role = email.toLowerCase().includes('admin') ? 'administrator' : 'customer';
    const next: User = { id: role === 'administrator' ? 'u3' : 'u1', name: role === 'administrator' ? 'Sarah Chen' : 'Maria Santos', email, role, status: 'Active', registeredAt: '2026-08-12' };
    setUser(next);
    persistUser(next);
    return true;
  };

  const register = async (data: { name: string; email: string; password: string; role: Role }): Promise<boolean> => {
    const next: User = { id: `u-${Date.now()}`, name: data.name, email: data.email, role: data.role, status: 'Active', registeredAt: new Date().toISOString().slice(0, 10) };
    setUser(next);
    persistUser(next);
    return true;
  };

  const logout = (): void => { setUser(null); persistUser(null); };

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
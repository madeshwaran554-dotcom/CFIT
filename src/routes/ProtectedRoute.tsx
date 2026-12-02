import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import type { Role } from '../types/models';

export default function ProtectedRoute({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role)
    return <Navigate to={user.role === 'administrator' ? '/admin' : '/customer'} replace />;
  return <Outlet />;
}
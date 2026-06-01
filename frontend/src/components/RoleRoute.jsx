import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FullPageLoader } from './ui/LoadingSpinner';

export default function RoleRoute({ children, roles }) {
  const { hasRole, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!hasRole(...roles)) return <Navigate to="/" replace />;

  return children;
}

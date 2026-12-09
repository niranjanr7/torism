import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/feedback/LoadingSpinner';

export default function RoleRoute({ role }) {
  const { firebaseUser, profile, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen label="Checking your account permissions…" />;
  if (!firebaseUser || !profile) return <Navigate to="/login" replace />;
  if (profile.role !== role) return <Navigate to="/unauthorised" replace />;
  return <Outlet />;
}

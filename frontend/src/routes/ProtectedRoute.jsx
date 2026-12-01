// Only logged-in normal users may pass.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loader } from '../components/Ui.jsx';

export default function ProtectedRoute() {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />;
  return <Outlet />;
}

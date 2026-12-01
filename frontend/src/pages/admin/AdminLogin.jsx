import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import LoginForm from '../../components/LoginForm.jsx';

export default function AdminLogin() {
  const { user, isAdmin, logout } = useAuth();
  if (user && isAdmin) return <Navigate to="/admin/dashboard" replace />;

  return (
    <div className="admin-login">
      <div className="panel auth-card">
        <h3>Admin login</h3>
        <p className="text-muted">Hotel staff only</p>
        {user ? (
          <>
            <div className="alert alert-warning">You are signed in as a guest. Log out to use an admin account.</div>
            <button className="btn btn-navy w-100" onClick={logout}>Log out</button>
          </>
        ) : (
          <LoginForm asAdmin />
        )}
        <p className="text-center mt-3 mb-0"><Link to="/">Back to website</Link></p>
      </div>
    </div>
  );
}

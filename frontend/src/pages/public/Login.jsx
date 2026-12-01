import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import LoginForm from '../../components/LoginForm.jsx';

export default function Login() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  // Once logged in, go back to the page the visitor originally wanted.
  if (user) return <Navigate to={isAdmin ? '/admin/dashboard' : location.state?.from || '/'} replace />;

  return (
    <section className="auth-wrap">
      <div className="panel auth-card">
        <h3>Guest login</h3>
        <LoginForm />
        <p className="text-center mt-3 mb-0">New here? <Link to="/register" state={location.state}>Create an account</Link></p>
      </div>
    </section>
  );
}

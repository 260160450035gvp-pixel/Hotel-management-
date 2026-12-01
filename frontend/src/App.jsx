import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  const { pathname } = useLocation();
  // Start each page at the top. Braces matter: an effect must not return a value.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return <AppRoutes />;
}

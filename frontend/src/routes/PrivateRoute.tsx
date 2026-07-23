import { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { TOKEN_STORAGE_KEY } from '../context/auth.constants';

export default function PrivateRoute({ children }: PropsWithChildren) {
  const { token, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <LoadingSpinner />
      </div>
    );
  }

  // Verificar tanto el token del estado como el localStorage como respaldo
  // Esto asegura que funcione incluso si el estado de React no se ha actualizado todavía
  const hasToken = token || (typeof window !== 'undefined' && window.localStorage.getItem(TOKEN_STORAGE_KEY));

  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

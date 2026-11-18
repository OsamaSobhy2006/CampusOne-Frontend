
import { Navigate, Outlet, useLocation } from 'react-router';
import { useEffect, useState } from 'react';

function ProtectedRoute() {
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const expiresAt = localStorage.getItem('tokenExpiresAt');

    const expirationTime = expiresAt
      ? new Date(expiresAt).getTime()
      : 0;

    const isValid =
      Boolean(token) &&
      Number.isFinite(expirationTime) &&
      expirationTime > Date.now();

    if (!isValid) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('tokenExpiresAt');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userRoles');
    }

    setIsAuthenticated(isValid);
  }, []);

  if (isAuthenticated === null) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;

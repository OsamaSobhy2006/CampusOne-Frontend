
import { Navigate, Outlet } from 'react-router';
import { useEffect, useState } from 'react';

function PublicRoute() {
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

    setIsAuthenticated(isValid);
  }, []);

  if (isAuthenticated === null) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;

import { Navigate, Outlet } from 'react-router';
import { hasAnyRole } from '../utils/authRoles';

function RoleRoute({ allowedRoles, redirectTo = '/home' }) {
  if (!hasAnyRole(allowedRoles)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}

export default RoleRoute;
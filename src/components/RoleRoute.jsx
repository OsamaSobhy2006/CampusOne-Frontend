
import { Navigate, Outlet, useOutletContext } from 'react-router';
import { hasAnyRole } from '../utils/authRoles';

function RoleRoute({ allowedRoles, redirectTo = '/home' }) {
  const outletContext = useOutletContext();

  if (!hasAnyRole(allowedRoles)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet context={outletContext} />;
}

export default RoleRoute;

export function getCurrentUserRoles() {
  const rawUser = localStorage.getItem('user');
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);
      const roles =
        parsed?.roles ||
        parsed?.user?.roles ||
        (parsed?.role ? [parsed.role] : []);

      if (Array.isArray(roles) && roles.length > 0) {
        return roles.map((r) => String(r).trim());
      }
    } catch {
    }
  }

  const token = localStorage.getItem('accessToken') || '';
  if (token && token.split('.').length === 3) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const claimRole =
        payload['role'] ||
        payload['roles'] ||
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

      if (Array.isArray(claimRole)) return claimRole.map(String);
      if (typeof claimRole === 'string' && claimRole) return [claimRole];
    } catch {
    }
  }

  return [];
}

export function hasAnyRole(allowedRoles = []) {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const userRoles = getCurrentUserRoles().map((r) => r.toLowerCase());
  return allowedRoles.some((role) =>
    userRoles.includes(String(role).toLowerCase())
  );
}
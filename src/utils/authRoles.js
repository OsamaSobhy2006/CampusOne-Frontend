
function normalizeRoles(roles) {
  if (!roles) return [];

  const values = Array.isArray(roles) ? roles : [roles];

  return values
    .map((role) => String(role).trim())
    .filter(Boolean);
}

export function getCurrentUserRoles() {
  const rawUser = localStorage.getItem('user');

  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);

      const roles =
        normalizeRoles(parsed?.roles).length > 0
          ? parsed.roles
          : normalizeRoles(parsed?.user?.roles).length > 0
            ? parsed.user.roles
            : parsed?.role || parsed?.user?.role;

      const normalized = normalizeRoles(roles);

      if (normalized.length > 0) return normalized;
    } catch {
      // Continue with token fallback
    }
  }

  const token = localStorage.getItem('accessToken') || '';

  if (token && token.split('.').length === 3) {
    try {
      const payloadPart = token.split('.')[1];
      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        '='
      );

      const payload = JSON.parse(atob(padded));

      const claimRole =
        payload['role'] ||
        payload['roles'] ||
        payload[
          'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
        ];

      return normalizeRoles(claimRole);
    } catch {
      // Invalid token payload
    }
  }

  return [];
}

export function hasAnyRole(allowedRoles = []) {
  if (!allowedRoles.length) return true;

  const userRoles = getCurrentUserRoles().map((role) =>
    role.toLowerCase()
  );

  return allowedRoles.some((role) =>
    userRoles.includes(String(role).trim().toLowerCase())
  );
}

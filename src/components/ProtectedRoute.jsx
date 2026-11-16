import { Navigate, Outlet, useLocation } from "react-router";

function isTokenValid(token, expiresAt) {
    if (!token || !expiresAt) 
        return false;
    

    const expirationTime = new Date(expiresAt).getTime();
    const currentTime = new Date().getTime();

    return Number.isFinite(expirationTime) && expirationTime > currentTime;
}

function ProtectedRoute() {
    const location = useLocation();
    const token = localStorage.getItem("accessToken");
    const expiresAt = localStorage.getItem("tokenExpiresAt");

    const isAuthenticated = isTokenValid(token, expiresAt);

    if (!isAuthenticated) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("tokenExpiresAt");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userRoles");

        return (
        <Navigate to="/login" replace state={{ from: location }} />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
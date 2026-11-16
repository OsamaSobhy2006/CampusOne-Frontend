import { Navigate, Outlet } from "react-router";

function PublicRoute() {
    const token = localStorage.getItem("accessToken");
    const expiresAt = localStorage.getItem("tokenExpiresAt");

    const expirationTime = expiresAt ? new Date(expiresAt).getTime() : 0;

    const isAuthenticated = Boolean(token) && Number.isFinite(expirationTime) && expirationTime > Date.now();

    if (isAuthenticated) 
        return <Navigate to="/home" replace />;
    

    return <Outlet />;
}

export default PublicRoute;
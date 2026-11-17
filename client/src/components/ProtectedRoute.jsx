import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading, sessionError, retrySession } = useAuth();
  const location = useLocation();

  if (loading) return <div className="state">Checking session...</div>;

  if (sessionError) {
    return (
      <div className="state state--error" role="alert">
        <p>Unable to verify your session. Check your connection and try again.</p>
        <button className="btn btn--primary" onClick={retrySession}>
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    console.info("[auth] protected route redirected to login", {
      from: location.pathname,
      reason: "no_authenticated_session",
    });
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.mustChangePassword && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/rooms" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;

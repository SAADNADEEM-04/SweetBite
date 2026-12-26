import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext";

function LoadingScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#FDF3F0]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D85B6B]/30 border-t-[#3E1412]" />
    </div>
  );
}

/**
 * Guards customer-facing routes.
 * - Redirects logged-in admins straight to the Admin Portal (/admin/products).
 * - When requireAuth is true, redirects unauthenticated visitors to /login.
 */
export function CustomerRoute({ children, requireAuth = false }) {
  const { isAuthenticated, isAdmin, loading, justLoggedOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin/products" replace />;
  }

  if (requireAuth && !isAuthenticated) {
    if (justLoggedOut) {
      return <Navigate to="/login" replace />;
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: "Please log in to continue.",
        }}
      />
    );
  }

  return children;
}

/**
 * Guards all /admin/* routes.
 * - Redirects logged-out visitors to /login.
 * - Redirects non-admin users (role === 'user') to /.
 */
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading, justLoggedOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    if (justLoggedOut) {
      return <Navigate to="/login" replace />;
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: "Please log in with an admin account to access the Admin Portal.",
        }}
      />
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

/**
 * Guards auth pages (/login, /register) for already-authenticated sessions.
 */
export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    if (isAdmin) {
      return <Navigate to="/admin/products" replace />;
    }
    const from = location.state?.from;
    const customerTarget = from && !from.startsWith("/admin") ? from : "/";
    return <Navigate to={customerTarget} replace />;
  }

  return children;
}

import { Navigate, useLocation } from "react-router-dom";

function CheckAuth({ isAuthenticated, user, children }) {
  const { pathname } = useLocation();
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isShopRoute = pathname === "/shop" || pathname.startsWith("/shop/");
  const homePath = user?.role === "admin" ? "/admin/dashboard" : "/shop/home";

  // ROOT
  if (pathname === "/") {
    return (
      <Navigate to={isAuthenticated ? homePath : "/auth/login"} replace />
    );
  }

  // NOT LOGGED IN
  if (!isAuthenticated && !isAuthRoute) {
    return <Navigate to="/auth/login" replace />;
  }

  // LOGGED IN -> AUTH PAGES
  if (isAuthenticated && isAuthRoute) {
    return <Navigate to={homePath} replace />;
  }

  // USER TRYING ADMIN
  if (isAuthenticated && user?.role !== "admin" && isAdminRoute) {
    return <Navigate to="/unauth-page" replace />;
  }

  // ADMIN ON SHOP ROUTES (allow product details preview)
  if (
    isAuthenticated &&
    user?.role === "admin" &&
    isShopRoute &&
    !pathname.startsWith("/shop/product/")
  ) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}

export default CheckAuth;
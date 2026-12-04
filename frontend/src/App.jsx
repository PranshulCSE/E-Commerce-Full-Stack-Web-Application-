import { lazy, Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import AuthLayout from "./components/auth/layout";
import AdminLayout from "./components/admin-view/layout";
import ShoppingLayout from "./components/shopping-view/layout";
import CheckAuth from "./components/common/check-auth";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "./store/auth-slice";
import { Skeleton } from "@/components/ui/skeleton";

const AuthLogin = lazy(() => import("./pages/auth/login"));
const AuthRegister = lazy(() => import("./pages/auth/register"));
const AdminDashboard = lazy(() => import("./pages/admin-view/dashboard"));
const AdminProducts = lazy(() => import("./pages/admin-view/products"));
const AdminOrders = lazy(() => import("./pages/admin-view/orders"));
const AdminFeatures = lazy(() => import("./pages/admin-view/features"));
const NotFound = lazy(() => import("./pages/not-found"));
const ShoppingHome = lazy(() => import("./pages/shopping-view/home"));
const ShoppingListing = lazy(() => import("./pages/shopping-view/listing"));
const ShoppingCheckout = lazy(() => import("./pages/shopping-view/checkout"));
const ShoppingAccount = lazy(() => import("./pages/shopping-view/account"));
const UnauthPage = lazy(() => import("./pages/unauth-page"));
const PaymentSuccessPage = lazy(
  () => import("./pages/shopping-view/payment-success")
);
const SearchProducts = lazy(() => import("./pages/shopping-view/search"));
const ProductDetailsPage = lazy(
  () => import("./pages/shopping-view/product-details-page")
);

function App() {
  const { user, isAuthenticated, isLoading } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (isLoading)
    return <Skeleton className="w-[800] bg-black h-[600px]" />;

  return (
    <div className="flex flex-col overflow-hidden bg-white">
      <Suspense fallback={<Skeleton className="w-full min-h-[50vh] bg-black" />}>
        <Routes>

        {/* ROOT */}
        <Route
          path="/"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user} />
          }
        />

        {/* AUTH */}
        <Route
          path="/auth"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <AuthLayout />
            </CheckAuth>
          }
        >
          <Route path="login" element={<AuthLogin />} />
          <Route path="register" element={<AuthRegister />} />
        </Route>

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <AdminLayout />
            </CheckAuth>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="features" element={<AdminFeatures />} />
        </Route>

        {/* SHOP */}
        <Route
  path="/shop"
  element={
    <CheckAuth isAuthenticated={isAuthenticated} user={user}>
      <ShoppingLayout />
    </CheckAuth>
  }
>
  <Route path="home" element={<ShoppingHome />} />
  <Route path="listing" element={<ShoppingListing />} />
  <Route path="product/:id" element={<ProductDetailsPage />} />

  {/* ✅ ADD CART HERE */}
  

  <Route path="checkout" element={<ShoppingCheckout />} />
  <Route path="account" element={<ShoppingAccount />} />
  <Route path="payment-success" element={<PaymentSuccessPage />} />
  <Route path="search" element={<SearchProducts />} />

          {/* ✅ FINAL FIX */}
          <Route path="product/:id" element={<ProductDetailsPage />} />

          <Route path="checkout" element={<ShoppingCheckout />} />
          <Route path="account" element={<ShoppingAccount />} />
          <Route path="payment-success" element={<PaymentSuccessPage />} />
          <Route path="search" element={<SearchProducts />} />
        </Route>
          
        {/* OTHER */}
        <Route path="/unauth-page" element={<UnauthPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="*" element={<NotFound />} />

        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
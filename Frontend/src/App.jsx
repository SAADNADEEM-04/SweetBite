import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { CartProvider } from "./context/CartProvider";
import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";
import {
  AdminRoute,
  CustomerRoute,
  GuestOnlyRoute,
} from "./components/RouteGuards";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminCustomCakesPage from "./pages/admin/AdminCustomCakesPage";
import AdminReviewsPage from "./pages/admin/AdminReviewsPage";
import AdminMessagesPage from "./pages/admin/AdminMessagesPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Customer Storefront & Auth Routes */}
            <Route element={<CustomerLayout />}>
              <Route
                path="/"
                element={
                  <CustomerRoute>
                    <HomePage />
                  </CustomerRoute>
                }
              />
              <Route
                path="/shop"
                element={
                  <CustomerRoute>
                    <HomePage />
                  </CustomerRoute>
                }
              />
              <Route
                path="/cart"
                element={
                  <CustomerRoute>
                    <CartPage />
                  </CustomerRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <CustomerRoute requireAuth>
                    <CheckoutPage />
                  </CustomerRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <CustomerRoute requireAuth>
                    <MyOrdersPage />
                  </CustomerRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <GuestOnlyRoute>
                    <LoginPage />
                  </GuestOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOnlyRoute>
                    <RegisterPage />
                  </GuestOnlyRoute>
                }
              />
            </Route>

            {/* Dedicated Admin Portal Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="products" replace />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="custom-cakes" element={<AdminCustomCakesPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

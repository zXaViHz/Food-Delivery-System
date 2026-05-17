import AppLayout from "../components/layout/AppLayout.jsx";
import ProtectedRoute from "../components/layout/ProtectedRoute.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import RegisterPage from "../features/auth/RegisterPage.jsx";
import RestaurantListPage from "../features/restaurants/RestaurantListPage.jsx";
import RestaurantDetailPage from "../features/restaurants/RestaurantDetailPage.jsx";
import CheckoutPage from "../features/cart/CheckoutPage.jsx";
import MyOrdersPage from "../features/orders/MyOrdersPage.jsx";
import OrderTrackingPage from "../features/orders/OrderTrackingPage.jsx";

export const routes = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <RestaurantListPage /> },
      { path: "restaurants/:restaurantId", element: <RestaurantDetailPage /> },
      {
        path: "checkout",
        element: (
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <CheckoutPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <MyOrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "orders/:orderId",
        element: (
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <OrderTrackingPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
];

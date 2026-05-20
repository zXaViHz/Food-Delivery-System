import AppLayout from "../components/layout/AppLayout.jsx";
import ProtectedRoute from "../components/layout/ProtectedRoute.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import RegisterPage from "../features/auth/RegisterPage.jsx";
import RestaurantListPage from "../features/restaurants/RestaurantListPage.jsx";
import RestaurantDetailPage from "../features/restaurant/RestaurantDetailPage.jsx";
import CheckoutPage from "../features/checkout/CheckoutPage.jsx";
import MyOrdersPage from "../features/orders/MyOrdersPage.jsx";
import OrderTrackingPage from "../features/orders/OrderTrackingPage.jsx";
import ManageMenuPage from "../features/owner/ManageMenuPage.jsx";
import OwnerDashboardPage from "../features/owner/OwnerDashboardPage.jsx";
import OwnerOrdersPage from "../features/owner/OwnerOrdersPage.jsx";
import DeliveryPoolPage from "../features/driver/DeliveryPoolPage.jsx";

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
      {
        path: "owner/dashboard",
        element: (
          <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
            <OwnerDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "owner/menu",
        element: (
          <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
            <ManageMenuPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "owner/orders",
        element: (
          <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
            <OwnerOrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "driver/delivery-pool",
        element: (
          <ProtectedRoute allowedRoles={["DRIVER", "ADMIN"]}>
            <DeliveryPoolPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
];

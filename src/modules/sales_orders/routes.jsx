import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { Navigate } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const SalesOrdersPage = lazy(() => import("./SalesOrdersPage.jsx").then((module) => ({ default: module.SalesOrdersPage })));

function SalesOrdersAccess() {
  const { session, hasPermission } = useAuth();
  const allowed = session?.user?.user_type === "admin" || hasPermission("crm.sales_order.view");
  return allowed ? <SalesOrdersPage /> : <Navigate to="/" replace />;
}

export const salesOrdersRoute = <Route path="sales-orders" element={<Suspense fallback={<PageLoading />}><SalesOrdersAccess /></Suspense>} />;

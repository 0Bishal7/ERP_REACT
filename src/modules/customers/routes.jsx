import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { PermissionRoute } from "../../shared/auth/PermissionRoute.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const CustomersPage = lazy(() => import("./CustomersPage.jsx").then((module) => ({ default: module.CustomersPage })));

export const customersRoute = <Route path="customers" element={<Suspense fallback={<PageLoading />}><PermissionRoute permission="crm.customer.view"><CustomersPage /></PermissionRoute></Suspense>} />;
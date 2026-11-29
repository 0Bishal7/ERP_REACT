import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { PermissionRoute } from "../../shared/auth/PermissionRoute.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const LeadsPage = lazy(() => import("./LeadsPage.jsx").then((module) => ({ default: module.LeadsPage })));

export const leadsRoute = <Route path="leads" element={<Suspense fallback={<PageLoading />}><PermissionRoute permission="crm.lead.view"><LeadsPage /></PermissionRoute></Suspense>} />;

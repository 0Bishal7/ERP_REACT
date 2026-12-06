import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { PermissionRoute } from "../../shared/auth/PermissionRoute.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const DealsPage = lazy(() => import("./DealsPage.jsx").then((module) => ({ default: module.DealsPage })));

export const dealsRoute = <Route path="deals" element={<Suspense fallback={<PageLoading />}><PermissionRoute permission="crm.deal.view"><DealsPage /></PermissionRoute></Suspense>} />;
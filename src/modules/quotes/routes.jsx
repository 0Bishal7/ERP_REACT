import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { PermissionRoute } from "../../shared/auth/PermissionRoute.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const QuotesPage = lazy(() => import("./QuotesPage.jsx").then((module) => ({ default: module.QuotesPage })));

export const quotesRoute = <Route path="quotes" element={<Suspense fallback={<PageLoading />}><PermissionRoute permission="crm.quote.view"><QuotesPage /></PermissionRoute></Suspense>} />;
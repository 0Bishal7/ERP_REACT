import { lazy, Suspense } from "react";
import { Route } from "react-router";
import { PermissionRoute } from "../../shared/auth/PermissionRoute.jsx";
import { PageLoading } from "../../shared/ui/PageLoading.jsx";

const ContactsPage = lazy(() => import("./ContactsPage.jsx").then((module) => ({ default: module.ContactsPage })));

export const contactsRoute = <Route path="contacts" element={<Suspense fallback={<PageLoading />}><PermissionRoute permission="crm.contact.view"><ContactsPage /></PermissionRoute></Suspense>} />;




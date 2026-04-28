import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { EmergencyPage } from "./pages/Emergency";
import { HomePage } from "./pages/Home";
import { ProfilePage } from "./pages/Profile";
import { SharePage } from "./pages/Share";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster position="top-center" richColors />
    </>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const emergencyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/emergency",
  component: EmergencyPage,
});

const shareRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/share/$sessionId",
  component: SharePage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  profileRoute,
  emergencyRoute,
  shareRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}

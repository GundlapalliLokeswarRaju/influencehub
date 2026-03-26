import { createBrowserRouter, Navigate } from "react-router";
import { Root } from "./components/Root";
import { HomePage } from "./pages/HomePage";
import { InfluencersPage } from "./pages/InfluencersPage";
import { InfluencerProfilePage } from "./pages/InfluencerProfilePage";
import { BusinessDashboard } from "./pages/BusinessDashboard";
import { BusinessUserDashboard } from "./pages/BusinessUserDashboard";
import { InfluencerDashboard } from "./pages/InfluencerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { LoginPage } from "./pages/LoginPage";
import { SignUpPage } from "./pages/SignUpPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomePage },

      // ── Auth pages (public) ──────────────────────────
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignUpPage },

      // ── BUSINESS users → Business User Dashboard ──────
      // Business users browse influencers they want to hire
      // (BusinessUserDashboard auto-fetches influencers from DB)
      {
        path: "dashboard/influencer",
        element: (
          <ProtectedRoute allowedRoles={["business", "admin"]}>
            <BusinessUserDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "influencers",
        element: (
          <ProtectedRoute allowedRoles={["business", "admin"]}>
            <InfluencersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "influencers/:id",
        element: (
          <ProtectedRoute allowedRoles={["business", "admin"]}>
            <InfluencerProfilePage />
          </ProtectedRoute>
        ),
      },

      // ── INFLUENCER users → see Business Dashboard ───
      // Influencers browse businesses to collaborate with
      {
        path: "dashboard/business",
        element: (
          <ProtectedRoute allowedRoles={["influencer", "admin"]}>
            <BusinessDashboard />
          </ProtectedRoute>
        ),
      },

      // ── ADMIN only ──────────────────────────────────
      {
        path: "dashboard/admin",
        element: (
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },

      // ── Catch-all ───────────────────────────────────
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

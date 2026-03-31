import { createBrowserRouter, Navigate } from "react-router";
import { Root } from "./components/Root";
import { HomePage } from "./pages/HomePage";
import { InfluencersPage } from "./pages/InfluencersPage";
import { InfluencerProfilePage } from "./pages/InfluencerProfilePage";
import { BusinessDashboard } from "./pages/BusinessDashboard";
import { BusinessUserDashboard } from "./pages/BusinessUserDashboard";
import { InfluencerDashboard } from "./pages/InfluencerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminCommandCenter } from "./pages/AdminCommandCenter";
import { LoginPage } from "./pages/LoginPage";
import { SignUpPage } from "./pages/SignUpPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { BusinessProfilePage } from "./pages/BusinessProfilePage";
import { InstagramCallback } from "./pages/InstagramCallback";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomePage },

      // ── Auth pages (public) ──────────────────────────
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignUpPage },

      // ── BUSINESS users → Business Dashboard ──────
      // Business users browse influencers they want to hire
      {
        path: "dashboard/business",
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
          <ProtectedRoute allowedRoles={["business", "admin", "influencer"]}>
            <InfluencerProfilePage />
          </ProtectedRoute>
        ),
      },

      // ── INFLUENCER users → Influencer Dashboard ───
      // Influencers browse businesses / campaigns
      {
        path: "dashboard/influencer",
        element: (
          <ProtectedRoute allowedRoles={["influencer", "admin"]}>
            <InfluencerDashboard />
          </ProtectedRoute>
        ),
      },


      {
        path: "businesses/:id",
        element: (
          <ProtectedRoute allowedRoles={["influencer", "admin", "business"]}>
            <BusinessProfilePage />
          </ProtectedRoute>
        ),
      },

      // ── GLOBAL CALLBACKS ───
      {
        path: "instagram/callback",
        element: <InstagramCallback />,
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
      {
        path: "admin/command-center",
        element: (
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminCommandCenter />
          </ProtectedRoute>
        ),
      },

      // ── Catch-all ───────────────────────────────────
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

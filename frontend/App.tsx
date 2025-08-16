import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { I18nProvider } from "./hooks/useI18n";
import { NotificationProvider } from "./hooks/useNotifications";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import EmailVerification from "./pages/EmailVerification";
import Unauthorized from "./pages/Unauthorized";

// Role-specific dashboards
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import AgencyDashboard from "./pages/agency/Dashboard";
import MediaBuyerDashboard from "./pages/mediabuyer/Dashboard";
import SupportDashboard from "./pages/support/Dashboard";

// Other pages
import Campaigns from "./pages/Campaigns";
import CampaignDetails from "./pages/CampaignDetails";
import Leads from "./pages/Leads";
import Analytics from "./pages/Analytics";
import Team from "./pages/Team";
import Settings from "./pages/Settings";
import Projects from "./pages/agency/Projects";
import SystemHealth from "./pages/superadmin/SystemHealth";
import UserManagement from "./pages/superadmin/UserManagement";
import Billing from "./pages/settings/Billing";
import Integrations from "./pages/settings/Integrations";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user } = useAuth();

  const getHomeRoute = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "superadmin": return "/superadmin";
      case "admin": return "/admin";
      case "agency": return "/agency";
      case "media_buyer": return "/mediabuyer";
      case "support": return "/support";
      default: return "/login";
    }
  };

  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<EmailVerification />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Redirect root to role-specific dashboard */}
      <Route path="/" element={<Navigate to={getHomeRoute()} replace />} />

      {/* Super Admin Routes */}
      <Route path="/superadmin/*" element={
        <ProtectedRoute requiredRoles={["superadmin"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<SuperAdminDashboard />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/health" element={<SystemHealth />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute requiredRoles={["admin"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Agency Routes */}
      <Route path="/agency/*" element={
        <ProtectedRoute requiredRoles={["agency"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<AgencyDashboard />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/campaigns/:id" element={<CampaignDetails />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/team" element={<Team />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Media Buyer Routes */}
      <Route path="/mediabuyer/*" element={
        <ProtectedRoute requiredRoles={["media_buyer"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<MediaBuyerDashboard />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/campaigns/:id" element={<CampaignDetails />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Support Routes */}
      <Route path="/support/*" element={
        <ProtectedRoute requiredRoles={["support"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<SupportDashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Shared settings routes accessible by multiple roles */}
      <Route path="/settings/*" element={
        <ProtectedRoute>
          <Layout>
            <Routes>
              <Route path="/" element={<Settings />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/integrations" element={<Integrations />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <I18nProvider>
          <AuthProvider>
            <NotificationProvider>
              <AppRoutes />
              <Toaster />
            </NotificationProvider>
          </AuthProvider>
        </I18nProvider>
      </Router>
    </QueryClientProvider>
  );
}

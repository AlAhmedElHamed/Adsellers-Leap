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
import Onboarding from "./pages/Onboarding";
import OnboardingOAuthCallback from "./pages/onboarding/OAuthCallback";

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
import OAuthCallback from "./pages/settings/OAuthCallback";
import CreativeStudio from "./pages/mediabuyer/CreativeStudio";
import OptimizationCenter from "./pages/mediabuyer/OptimizationCenter";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Force onboarding if authenticated but not completed
  if (isAuthenticated && user && !user.onboardingCompleted) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/onboarding/callback/:platform" element={<OnboardingOAuthCallback />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  const getHomeRoute = () => {
    if (!isAuthenticated || !user) return "/login";
    switch (user.role) {
      case "superadmin": return "/superadmin";
      case "admin": return "/admin";
      case "agency": return "/agency";
      case "media_buyer": return "/media_buyer";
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
      
      {/* Redirect away from onboarding if already completed */}
      <Route path="/onboarding" element={<Navigate to={getHomeRoute()} replace />} />

      {/* Super Admin Routes */}
      <Route path="/superadmin/*" element={
        <ProtectedRoute requiredRoles={["superadmin"]} requiredPermissions={["canManagePlatform"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<SuperAdminDashboard />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/health" element={<SystemHealth />} />
              <Route path="/settings/*" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute requiredRoles={["admin"]} requiredPermissions={["canManageAllAgencies"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/settings/*" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Agency Routes */}
      <Route path="/agency/*" element={
        <ProtectedRoute requiredRoles={["agency"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<AgencyDashboard currentUserId={user?.id || ''} />} />
              <Route path="/campaigns" element={<ProtectedRoute requiredPermissions={["canCreateCampaigns"]}><Campaigns /></ProtectedRoute>} />
              <Route path="/campaigns/:id" element={<ProtectedRoute requiredPermissions={["canViewAnalytics"]}><CampaignDetails /></ProtectedRoute>} />
              <Route path="/leads" element={<ProtectedRoute requiredPermissions={["canManageLeads"]}><Leads /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute requiredPermissions={["canViewAnalytics"]}><Analytics /></ProtectedRoute>} />
              <Route path="/team" element={<ProtectedRoute requiredPermissions={["canManageTeam"]}><Team /></ProtectedRoute>} />
              <Route path="/projects" element={<ProtectedRoute requiredPermissions={["canManageClients"]}><Projects /></ProtectedRoute>} />
              <Route path="/settings/*" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Media Buyer Routes */}
      <Route path="/media_buyer/*" element={
        <ProtectedRoute requiredRoles={["media_buyer"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<MediaBuyerDashboard />} />
              <Route path="/campaigns" element={<ProtectedRoute requiredPermissions={["canCreateCampaigns"]}><Campaigns /></ProtectedRoute>} />
              <Route path="/campaigns/:id" element={<ProtectedRoute requiredPermissions={["canViewAnalytics"]}><CampaignDetails /></ProtectedRoute>} />
              <Route path="/creative" element={<ProtectedRoute requiredPermissions={["canUseAI"]}><CreativeStudio /></ProtectedRoute>} />
              <Route path="/optimization" element={<ProtectedRoute requiredPermissions={["canUseAI"]}><OptimizationCenter /></ProtectedRoute>} />
              <Route path="/leads" element={<ProtectedRoute requiredPermissions={["canManageLeads"]}><Leads /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute requiredPermissions={["canViewAnalytics"]}><Analytics /></ProtectedRoute>} />
              <Route path="/settings/*" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Support Routes */}
      <Route path="/support/*" element={
        <ProtectedRoute requiredRoles={["support"]} requiredPermissions={["canAccessSupport"]}>
          <Layout>
            <Routes>
              <Route path="/" element={<SupportDashboard />} />
              <Route path="/settings/*" element={<Settings />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />
      
      {/* Standalone Settings Routes for shared access */}
      <Route path="/settings/integrations/callback/:platform" element={<OAuthCallback />} />
      <Route path="/settings/*" element={
        <ProtectedRoute>
          <Layout>
            <Settings />
          </Layout>
        </ProtectedRoute>
      } />

      {/* Catch-all to redirect to the correct home page */}
      <Route path="*" element={<Navigate to={getHomeRoute()} replace />} />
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

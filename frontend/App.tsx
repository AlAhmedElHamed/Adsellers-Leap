import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "./hooks/useAuth";
import { I18nProvider } from "./hooks/useI18n";
import { NotificationProvider } from "./hooks/useNotifications";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Campaigns from "./pages/Campaigns";
import CampaignDetails from "./pages/CampaignDetails";
import Leads from "./pages/Leads";
import Analytics from "./pages/Analytics";
import Team from "./pages/Team";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import EmailVerification from "./pages/EmailVerification";
import Unauthorized from "./pages/Unauthorized";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <I18nProvider>
          <AuthProvider>
            <NotificationProvider>
              <Routes>
                {/* Public Authentication Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/verify-email" element={<EmailVerification />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                
                {/* Protected Routes with Layout */}
                <Route path="/*" element={
                  <ProtectedRoute>
                    <Layout>
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        
                        <Route path="/campaigns" element={
                          <ProtectedRoute requiredRoles={["admin", "agency", "media_buyer"]}>
                            <Campaigns />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/campaigns/:id" element={
                          <ProtectedRoute requiredRoles={["admin", "agency", "media_buyer"]}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/leads" element={
                          <ProtectedRoute requiredRoles={["agency", "media_buyer", "support"]}>
                            <Leads />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/analytics" element={
                          <ProtectedRoute requiredRoles={["admin", "agency", "media_buyer"]}>
                            <Analytics />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/team" element={
                          <ProtectedRoute requiredRoles={["agency"]}>
                            <Team />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/settings" element={<Settings />} />
                      </Routes>
                    </Layout>
                  </ProtectedRoute>
                } />
              </Routes>
              <Toaster />
            </NotificationProvider>
          </AuthProvider>
        </I18nProvider>
      </Router>
    </QueryClientProvider>
  );
}

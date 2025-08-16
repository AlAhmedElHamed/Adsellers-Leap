import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { UserRole, UserPermissions } from "~backend/teams/types";
import backend from "~backend/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: UserPermissions;
  avatar?: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  onboardingCompleted: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, twoFactorCode?: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  enableTwoFactor: () => Promise<{ qrCode: string; secret: string }>;
  verifyTwoFactor: (code: string) => Promise<void>;
  disableTwoFactor: (password: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName?: string;
  role?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getDefaultPermissions(role: UserRole): UserPermissions {
  switch (role) {
    case "superadmin":
      return {
        canManagePlatform: true,
        canManageBilling: true,
        canManageApiConfig: true,
        canViewSystemMetrics: true,
        canManageAllAgencies: true,
        canViewAllCampaigns: true,
        canModifyAllCampaigns: true,
        canManageSupportTickets: true,
        canAccessLiveChat: true,
        canManageTeam: true,
        canManageClients: true,
        canManageTeamInvitations: true,
        canViewTeamAnalytics: true,
        canManageTeamBilling: true,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: true,
        canUseAI: true,
        canAccessSupport: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: true,
      };
    case "admin":
      return {
        canManageAllAgencies: true,
        canViewAllCampaigns: true,
        canModifyAllCampaigns: true,
        canManageSupportTickets: true,
        canAccessLiveChat: true,
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: false,
        canAccessSupport: true,
      };
    case "agency":
      return {
        canManageTeam: true,
        canManageClients: true,
        canManageTeamInvitations: true,
        canViewTeamAnalytics: true,
        canManageTeamBilling: true,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: true,
        canUseAI: true,
        canAccessSupport: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: true,
      };
    case "media_buyer":
      return {
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: false,
        canUseAI: true,
        canAccessSupport: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: false,
      };
    case "support":
      return {
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: false,
        canEditCampaigns: false,
        canDeleteCampaigns: false,
        canAccessSupport: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: false,
      };
    default:
      return {
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: false,
        canEditCampaigns: false,
        canDeleteCampaigns: false,
        canViewAnalytics: false,
        canManageLeads: false,
        canViewReports: false,
        canManageAutomation: false,
        canAccessSupport: true,
      };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session on mount
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setIsLoading(false);
        return;
      }

      // Simulate API call to verify token and get user data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock user data based on stored token
      const mockUser: User | null = JSON.parse(localStorage.getItem("user") || "null");
      
      if (mockUser) {
        // Ensure permissions are present, if not, add them
        if (!mockUser.permissions) {
          mockUser.permissions = getDefaultPermissions(mockUser.role);
        }
        setUser(mockUser);
      }
    } catch (error) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, twoFactorCode?: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock different user roles based on email
      let role: UserRole = "media_buyer";
      if (email.includes("superadmin")) role = "superadmin";
      else if (email.includes("admin")) role = "admin";
      else if (email.includes("agency")) role = "agency";
      else if (email.includes("support")) role = "support";

      const mockUser: User = {
        id: "demo-user-id",
        name: email.split("@")[0],
        email,
        role,
        permissions: getDefaultPermissions(role),
        emailVerified: true,
        twoFactorEnabled: false,
        onboardingCompleted: false, // Always start with onboarding incomplete for demo
      };

      setUser(mockUser);
      localStorage.setItem("authToken", "mock-jwt-token");
      localStorage.setItem("user", JSON.stringify(mockUser));
      
      // Redirect is handled by App.tsx based on onboarding status
    } catch (error) {
      throw new Error("Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check if email already exists
      if (userData.email === "existing@example.com") {
        throw new Error("An account with this email already exists.");
      }
      
      // Registration successful - user needs to verify email
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const forgotPassword = async (email: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (email === "nonexistent@example.com") {
      throw new Error("No account found with this email address.");
    }
  };

  const resetPassword = async (token: string, password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (token === "invalid") {
      throw new Error("Invalid or expired reset token.");
    }
  };

  const verifyEmail = async (token: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (token === "expired") {
      throw new Error("Verification link has expired.");
    } else if (token === "invalid") {
      throw new Error("Invalid verification link.");
    }
  };

  const resendVerification = async (email: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  const updateProfile = async (data: Partial<User>) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUser(prev => prev ? { ...prev, ...data } : null);
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (currentPassword !== "currentpass") {
      throw new Error("Current password is incorrect.");
    }
  };

  const enableTwoFactor = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      qrCode: "data:image/png;base64,mock-qr-code",
      secret: "MOCK2FA3SECRET4KEY5"
    };
  };

  const verifyTwoFactor = async (code: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (code !== "123456") {
      throw new Error("Invalid verification code.");
    }
    
    setUser(prev => prev ? { ...prev, twoFactorEnabled: true } : null);
  };

  const disableTwoFactor = async (password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (password !== "password") {
      throw new Error("Incorrect password.");
    }
    
    setUser(prev => prev ? { ...prev, twoFactorEnabled: false } : null);
  };

  const completeOnboarding = async () => {
    if (!user) return;
    // In a real app, this would be an API call
    // await backend.teams.completeOnboarding({ userId: user.id });
    const updatedUser = { ...user, onboardingCompleted: true };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerification,
    updateProfile,
    changePassword,
    enableTwoFactor,
    verifyTwoFactor,
    disableTwoFactor,
    completeOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

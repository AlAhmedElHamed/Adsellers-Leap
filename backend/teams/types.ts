export type UserRole = "superadmin" | "admin" | "agency" | "media_buyer" | "support";
export type TeamMemberStatus = "active" | "inactive" | "pending";
export type InvitationStatus = "pending" | "accepted" | "declined" | "expired";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: TeamMemberStatus;
  teamId?: string;
  clientIds: string[];
  permissions: UserPermissions;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  memberCount: number;
  planType: PlanType;
  planLimits: PlanLimits;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: UserRole;
  status: TeamMemberStatus;
  permissions: UserPermissions;
  joinedAt: Date;
  updatedAt: Date;
}

export interface Client {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  contactEmail?: string;
  contactPhone?: string;
  teamId: string;
  assignedUserIds: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  email: string;
  role: UserRole;
  permissions: UserPermissions;
  invitedBy: string;
  status: InvitationStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPermissions {
  // Platform Management (SuperAdmin only)
  canManagePlatform?: boolean;
  canManageBilling?: boolean;
  canManageApiConfig?: boolean;
  canViewSystemMetrics?: boolean;
  
  // Admin permissions
  canManageAllAgencies?: boolean;
  canViewAllCampaigns?: boolean;
  canModifyAllCampaigns?: boolean;
  canManageSupportTickets?: boolean;
  canAccessLiveChat?: boolean;
  
  // Agency permissions
  canManageTeam: boolean;
  canManageClients: boolean;
  canManageTeamInvitations?: boolean;
  canViewTeamAnalytics?: boolean;
  canManageTeamBilling?: boolean;
  
  // Media Buyer permissions
  canCreateCampaigns: boolean;
  canEditCampaigns: boolean;
  canDeleteCampaigns: boolean;
  canUseAI?: boolean;
  canAccessSupport?: boolean;
  
  // General permissions
  canViewAnalytics: boolean;
  canManageLeads: boolean;
  canViewReports: boolean;
  canManageAutomation: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  teamId?: string;
  clientId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: any;
  timestamp: Date;
}

export type PlanType = "starter" | "professional" | "enterprise" | "custom";

export interface PlanLimits {
  maxTeamMembers: number;
  maxClients: number;
  maxCampaigns: number;
  maxMonthlySpend: number;
  aiCreditsPerMonth: number;
  supportLevel: "basic" | "priority" | "dedicated";
  features: string[];
}

export interface SupportTicket {
  id: string;
  userId: string;
  teamId?: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformSettings {
  id: string;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  maxTeamsPerUser: number;
  defaultPlanType: PlanType;
  apiRateLimits: {
    requestsPerMinute: number;
    requestsPerHour: number;
  };
  thirdPartyIntegrations: {
    facebook: { enabled: boolean; apiKey?: string };
    google: { enabled: boolean; apiKey?: string };
    tiktok: { enabled: boolean; apiKey?: string };
    snapchat: { enabled: boolean; apiKey?: string };
    linkedin: { enabled: boolean; apiKey?: string };
  };
  updatedAt: Date;
}

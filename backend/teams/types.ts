export type UserRole = "admin" | "agency" | "media_buyer" | "support";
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
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  memberCount: number;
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
  canManageTeam: boolean;
  canManageClients: boolean;
  canCreateCampaigns: boolean;
  canEditCampaigns: boolean;
  canDeleteCampaigns: boolean;
  canViewAnalytics: boolean;
  canManageLeads: boolean;
  canViewReports: boolean;
  canManageAutomation: boolean;
  canAccessSupport: boolean;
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

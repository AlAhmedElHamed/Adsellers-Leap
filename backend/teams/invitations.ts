import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { TeamInvitation, UserRole, UserPermissions, InvitationStatus } from "./types";

export interface CreateInvitationRequest {
  teamId: string;
  email: string;
  role: UserRole;
  permissions?: UserPermissions;
  invitedBy: string;
}

export interface ListInvitationsRequest {
  teamId?: Query<string>;
  email?: Query<string>;
  status?: Query<InvitationStatus>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListInvitationsResponse {
  invitations: TeamInvitation[];
  total: number;
}

export interface UpdateInvitationRequest {
  id: string;
  status: InvitationStatus;
}

export interface GetInvitationRequest {
  id: string;
}

export interface DeleteInvitationRequest {
  id: string;
}

// Creates a new team invitation.
export const createInvitation = api<CreateInvitationRequest, TeamInvitation>(
  { expose: true, method: "POST", path: "/teams/invitations" },
  async (req) => {
    const defaultPermissions = getDefaultPermissions(req.role);
    const permissions = req.permissions || defaultPermissions;
    
    const invitation = await teamsDB.queryRow<TeamInvitation>`
      INSERT INTO team_invitations (team_id, email, role, permissions, invited_by)
      VALUES (${req.teamId}, ${req.email}, ${req.role}, ${JSON.stringify(permissions)}, ${req.invitedBy})
      RETURNING id, team_id as "teamId", email, role, permissions, invited_by as "invitedBy", 
                status, expires_at as "expiresAt", created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!invitation) {
      throw APIError.internal("failed to create invitation");
    }
    
    return invitation;
  }
);

// Retrieves team invitations with optional filtering.
export const listInvitations = api<ListInvitationsRequest, ListInvitationsResponse>(
  { expose: true, method: "GET", path: "/teams/invitations" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.teamId) {
      whereClause += `WHERE team_id = $${paramIndex}`;
      params.push(req.teamId);
      paramIndex++;
    }
    
    if (req.email) {
      whereClause += whereClause ? ` AND email = $${paramIndex}` : `WHERE email = $${paramIndex}`;
      params.push(req.email);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += whereClause ? ` AND status = $${paramIndex}` : `WHERE status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }
    
    const invitations = await teamsDB.rawQueryAll<TeamInvitation>(
      `SELECT id, team_id as "teamId", email, role, permissions, invited_by as "invitedBy", 
              status, expires_at as "expiresAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM team_invitations ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM team_invitations ${whereClause}`,
      ...params
    );
    
    return {
      invitations,
      total: totalResult?.count || 0
    };
  }
);

// Retrieves a specific invitation by ID.
export const getInvitation = api<GetInvitationRequest, TeamInvitation>(
  { expose: true, method: "GET", path: "/teams/invitations/:id" },
  async (req) => {
    const invitation = await teamsDB.queryRow<TeamInvitation>`
      SELECT id, team_id as "teamId", email, role, permissions, invited_by as "invitedBy", 
             status, expires_at as "expiresAt", created_at as "createdAt", updated_at as "updatedAt"
      FROM team_invitations
      WHERE id = ${req.id}
    `;
    
    if (!invitation) {
      throw APIError.notFound("invitation not found");
    }
    
    return invitation;
  }
);

// Updates an invitation status.
export const updateInvitation = api<UpdateInvitationRequest, TeamInvitation>(
  { expose: true, method: "PUT", path: "/teams/invitations/:id" },
  async (req) => {
    const invitation = await teamsDB.rawQueryRow<TeamInvitation>(
      `UPDATE team_invitations 
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, team_id as "teamId", email, role, permissions, invited_by as "invitedBy", 
                 status, expires_at as "expiresAt", created_at as "createdAt", updated_at as "updatedAt"`,
      req.status, req.id
    );
    
    if (!invitation) {
      throw APIError.notFound("invitation not found");
    }
    
    return invitation;
  }
);

// Deletes an invitation.
export const deleteInvitation = api<DeleteInvitationRequest, void>(
  { expose: true, method: "DELETE", path: "/teams/invitations/:id" },
  async (req) => {
    const result = await teamsDB.queryRow<{ count: number }>`
      DELETE FROM team_invitations WHERE id = ${req.id}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("invitation not found");
    }
  }
);

function getDefaultPermissions(role: UserRole): UserPermissions {
  switch (role) {
    case "admin":
      return {
        canManageTeam: true,
        canManageClients: true,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: true,
        canAccessSupport: true,
      };
    case "agency":
      return {
        canManageTeam: true,
        canManageClients: true,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: true,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: true,
        canAccessSupport: true,
      };
    case "media_buyer":
      return {
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: true,
        canEditCampaigns: true,
        canDeleteCampaigns: false,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: false,
        canAccessSupport: true,
      };
    case "support":
      return {
        canManageTeam: false,
        canManageClients: false,
        canCreateCampaigns: false,
        canEditCampaigns: false,
        canDeleteCampaigns: false,
        canViewAnalytics: true,
        canManageLeads: true,
        canViewReports: true,
        canManageAutomation: false,
        canAccessSupport: true,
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

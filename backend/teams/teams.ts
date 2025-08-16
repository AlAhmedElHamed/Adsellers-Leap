import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { Team, TeamMember, UserRole, UserPermissions, PlanType, PlanLimits } from "./types";

export interface CreateTeamRequest {
  name: string;
  description?: string;
  ownerId: string;
  planType?: PlanType;
}

export interface ListTeamsRequest {
  ownerId?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListTeamsResponse {
  teams: Team[];
  total: number;
}

export interface UpdateTeamRequest {
  id: string;
  name?: string;
  description?: string;
  planType?: PlanType;
}

export interface GetTeamRequest {
  id: string;
}

export interface DeleteTeamRequest {
  id: string;
}

export interface AddTeamMemberRequest {
  teamId: string;
  userId: string;
  role: UserRole;
  permissions?: UserPermissions;
}

export interface ListTeamMembersRequest {
  teamId: string;
  role?: Query<UserRole>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListTeamMembersResponse {
  members: (TeamMember & { userName: string; userEmail: string })[];
  total: number;
}

export interface UpdateTeamMemberRequest {
  teamId: string;
  userId: string;
  role?: UserRole;
  permissions?: UserPermissions;
}

export interface RemoveTeamMemberRequest {
  teamId: string;
  userId: string;
}

// Creates a new team.
export const createTeam = api<CreateTeamRequest, Team>(
  { expose: true, method: "POST", path: "/teams" },
  async (req) => {
    const planType = req.planType || "starter";
    const planLimits = getDefaultPlanLimits(planType);
    
    const team = await teamsDB.queryRow<Team>`
      INSERT INTO teams (name, description, owner_id, plan_type, plan_limits)
      VALUES (${req.name}, ${req.description || null}, ${req.ownerId}, ${planType}, ${JSON.stringify(planLimits)})
      RETURNING id, name, description, owner_id as "ownerId", member_count as "memberCount", 
                plan_type as "planType", plan_limits as "planLimits",
                created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!team) {
      throw APIError.internal("failed to create team");
    }
    
    // Add the owner as a team member with agency role
    await teamsDB.exec`
      INSERT INTO team_members (team_id, user_id, role, permissions)
      VALUES (${team.id}, ${req.ownerId}, 'agency', ${JSON.stringify(getDefaultPermissions("agency"))})
    `;
    
    // Update user's team_id
    await teamsDB.exec`
      UPDATE users SET team_id = ${team.id} WHERE id = ${req.ownerId}
    `;
    
    return team;
  }
);

// Retrieves teams with optional filtering.
export const listTeams = api<ListTeamsRequest, ListTeamsResponse>(
  { expose: true, method: "GET", path: "/teams" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.ownerId) {
      whereClause += `WHERE owner_id = $${paramIndex}`;
      params.push(req.ownerId);
      paramIndex++;
    }
    
    const teams = await teamsDB.rawQueryAll<Team>(
      `SELECT id, name, description, owner_id as "ownerId", member_count as "memberCount", 
              plan_type as "planType", plan_limits as "planLimits",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM teams ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM teams ${whereClause}`,
      ...params
    );
    
    return {
      teams,
      total: totalResult?.count || 0
    };
  }
);

// Retrieves a specific team by ID.
export const getTeam = api<GetTeamRequest, Team>(
  { expose: true, method: "GET", path: "/teams/:id" },
  async (req) => {
    const team = await teamsDB.queryRow<Team>`
      SELECT id, name, description, owner_id as "ownerId", member_count as "memberCount", 
             plan_type as "planType", plan_limits as "planLimits",
             created_at as "createdAt", updated_at as "updatedAt"
      FROM teams
      WHERE id = ${req.id}
    `;
    
    if (!team) {
      throw APIError.notFound("team not found");
    }
    
    return team;
  }
);

// Updates an existing team.
export const updateTeam = api<UpdateTeamRequest, Team>(
  { expose: true, method: "PUT", path: "/teams/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }
    
    if (req.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      params.push(req.description);
      paramIndex++;
    }
    
    if (req.planType !== undefined) {
      updates.push(`plan_type = $${paramIndex}`);
      params.push(req.planType);
      paramIndex++;
      
      // Update plan limits when plan type changes
      const planLimits = getDefaultPlanLimits(req.planType);
      updates.push(`plan_limits = $${paramIndex}`);
      params.push(JSON.stringify(planLimits));
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const team = await teamsDB.rawQueryRow<Team>(
      `UPDATE teams 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, name, description, owner_id as "ownerId", member_count as "memberCount", 
                 plan_type as "planType", plan_limits as "planLimits",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, req.id
    );
    
    if (!team) {
      throw APIError.notFound("team not found");
    }
    
    return team;
  }
);

// Deletes a team.
export const deleteTeam = api<DeleteTeamRequest, void>(
  { expose: true, method: "DELETE", path: "/teams/:id" },
  async (req) => {
    const result = await teamsDB.queryRow<{ count: number }>`
      DELETE FROM teams WHERE id = ${req.id}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("team not found");
    }
  }
);

// Adds a member to a team.
export const addTeamMember = api<AddTeamMemberRequest, TeamMember>(
  { expose: true, method: "POST", path: "/teams/:teamId/members" },
  async (req) => {
    const defaultPermissions = getDefaultPermissions(req.role);
    const permissions = req.permissions || defaultPermissions;
    
    const member = await teamsDB.queryRow<TeamMember>`
      INSERT INTO team_members (team_id, user_id, role, permissions)
      VALUES (${req.teamId}, ${req.userId}, ${req.role}, ${JSON.stringify(permissions)})
      RETURNING id, team_id as "teamId", user_id as "userId", role, status, permissions, 
                joined_at as "joinedAt", updated_at as "updatedAt"
    `;
    
    if (!member) {
      throw APIError.internal("failed to add team member");
    }
    
    // Update team member count
    await teamsDB.exec`
      UPDATE teams SET member_count = member_count + 1, updated_at = NOW() WHERE id = ${req.teamId}
    `;
    
    // Update user's team_id
    await teamsDB.exec`
      UPDATE users SET team_id = ${req.teamId} WHERE id = ${req.userId}
    `;
    
    return member;
  }
);

// Retrieves team members.
export const listTeamMembers = api<ListTeamMembersRequest, ListTeamMembersResponse>(
  { expose: true, method: "GET", path: "/teams/:teamId/members" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "WHERE tm.team_id = $1";
    const params: any[] = [req.teamId];
    let paramIndex = 2;
    
    if (req.role) {
      whereClause += ` AND tm.role = $${paramIndex}`;
      params.push(req.role);
      paramIndex++;
    }
    
    const members = await teamsDB.rawQueryAll<TeamMember & { userName: string; userEmail: string }>(
      `SELECT tm.id, tm.team_id as "teamId", tm.user_id as "userId", tm.role, tm.status, tm.permissions, 
              tm.joined_at as "joinedAt", tm.updated_at as "updatedAt",
              u.name as "userName", u.email as "userEmail"
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       ${whereClause}
       ORDER BY tm.joined_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM team_members tm ${whereClause}`,
      ...params
    );
    
    return {
      members,
      total: totalResult?.count || 0
    };
  }
);

// Updates a team member.
export const updateTeamMember = api<UpdateTeamMemberRequest, TeamMember>(
  { expose: true, method: "PUT", path: "/teams/:teamId/members/:userId" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.role !== undefined) {
      updates.push(`role = $${paramIndex}`);
      params.push(req.role);
      paramIndex++;
    }
    
    if (req.permissions !== undefined) {
      updates.push(`permissions = $${paramIndex}`);
      params.push(JSON.stringify(req.permissions));
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const member = await teamsDB.rawQueryRow<TeamMember>(
      `UPDATE team_members 
       SET ${updates.join(", ")}
       WHERE team_id = $${paramIndex} AND user_id = $${paramIndex + 1}
       RETURNING id, team_id as "teamId", user_id as "userId", role, status, permissions, 
                 joined_at as "joinedAt", updated_at as "updatedAt"`,
      ...params, req.teamId, req.userId
    );
    
    if (!member) {
      throw APIError.notFound("team member not found");
    }
    
    return member;
  }
);

// Removes a member from a team.
export const removeTeamMember = api<RemoveTeamMemberRequest, void>(
  { expose: true, method: "DELETE", path: "/teams/:teamId/members/:userId" },
  async (req) => {
    const result = await teamsDB.queryRow<{ count: number }>`
      DELETE FROM team_members WHERE team_id = ${req.teamId} AND user_id = ${req.userId}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("team member not found");
    }
    
    // Update team member count
    await teamsDB.exec`
      UPDATE teams SET member_count = member_count - 1, updated_at = NOW() WHERE id = ${req.teamId}
    `;
    
    // Remove user's team_id
    await teamsDB.exec`
      UPDATE users SET team_id = NULL WHERE id = ${req.userId}
    `;
  }
);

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

function getDefaultPlanLimits(planType: PlanType): PlanLimits {
  switch (planType) {
    case "starter":
      return {
        maxTeamMembers: 5,
        maxClients: 3,
        maxCampaigns: 10,
        maxMonthlySpend: 10000,
        aiCreditsPerMonth: 100,
        supportLevel: "basic",
        features: ["basic_analytics", "campaign_management", "lead_tracking"]
      };
    case "professional":
      return {
        maxTeamMembers: 25,
        maxClients: 15,
        maxCampaigns: 50,
        maxMonthlySpend: 50000,
        aiCreditsPerMonth: 500,
        supportLevel: "priority",
        features: ["advanced_analytics", "ai_optimization", "automation_rules", "team_collaboration"]
      };
    case "enterprise":
      return {
        maxTeamMembers: 100,
        maxClients: 50,
        maxCampaigns: 200,
        maxMonthlySpend: 200000,
        aiCreditsPerMonth: 2000,
        supportLevel: "dedicated",
        features: ["custom_integrations", "white_label", "advanced_reporting", "dedicated_support"]
      };
    case "custom":
      return {
        maxTeamMembers: -1, // Unlimited
        maxClients: -1,
        maxCampaigns: -1,
        maxMonthlySpend: -1,
        aiCreditsPerMonth: -1,
        supportLevel: "dedicated",
        features: ["everything", "custom_development", "sla_guarantee"]
      };
    default:
      return getDefaultPlanLimits("starter");
  }
}

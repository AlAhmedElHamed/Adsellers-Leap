import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { User, UserRole, TeamMemberStatus, UserPermissions } from "./types";

export interface CreateUserRequest {
  email: string;
  name: string;
  role: UserRole;
  teamId?: string;
  clientIds?: string[];
  permissions?: UserPermissions;
}

export interface ListUsersRequest {
  teamId?: Query<string>;
  role?: Query<UserRole>;
  status?: Query<TeamMemberStatus>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListUsersResponse {
  users: User[];
  total: number;
}

export interface UpdateUserRequest {
  id: string;
  name?: string;
  role?: UserRole;
  status?: TeamMemberStatus;
  teamId?: string;
  clientIds?: string[];
  permissions?: UserPermissions;
  onboardingCompleted?: boolean;
}

export interface GetUserRequest {
  id: string;
}

// Creates a new user.
export const createUser = api<CreateUserRequest, User>(
  { expose: true, method: "POST", path: "/teams/users" },
  async (req) => {
    const defaultPermissions = getDefaultPermissions(req.role);
    const permissions = req.permissions || defaultPermissions;
    
    const user = await teamsDB.queryRow<User>`
      INSERT INTO users (email, name, role, team_id, client_ids, permissions)
      VALUES (${req.email}, ${req.name}, ${req.role}, ${req.teamId || null}, 
              ${JSON.stringify(req.clientIds || [])}, ${JSON.stringify(permissions)})
      RETURNING id, email, name, role, status, team_id as "teamId", 
                client_ids as "clientIds", permissions, onboarding_completed as "onboardingCompleted",
                created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!user) {
      throw APIError.internal("failed to create user");
    }
    
    return user;
  }
);

// Retrieves users with optional filtering.
export const listUsers = api<ListUsersRequest, ListUsersResponse>(
  { expose: true, method: "GET", path: "/teams/users" },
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
    
    if (req.role) {
      whereClause += whereClause ? ` AND role = $${paramIndex}` : `WHERE role = $${paramIndex}`;
      params.push(req.role);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += whereClause ? ` AND status = $${paramIndex}` : `WHERE status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }
    
    const users = await teamsDB.rawQueryAll<User>(
      `SELECT id, email, name, role, status, team_id as "teamId", 
              client_ids as "clientIds", permissions, onboarding_completed as "onboardingCompleted",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM users ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM users ${whereClause}`,
      ...params
    );
    
    return {
      users,
      total: totalResult?.count || 0
    };
  }
);

// Retrieves a specific user by ID.
export const getUser = api<GetUserRequest, User>(
  { expose: true, method: "GET", path: "/teams/users/:id" },
  async (req) => {
    const user = await teamsDB.queryRow<User>`
      SELECT id, email, name, role, status, team_id as "teamId", 
             client_ids as "clientIds", permissions, onboarding_completed as "onboardingCompleted",
             created_at as "createdAt", updated_at as "updatedAt"
      FROM users
      WHERE id = ${req.id}
    `;
    
    if (!user) {
      throw APIError.notFound("user not found");
    }
    
    return user;
  }
);

// Updates an existing user.
export const updateUser = api<UpdateUserRequest, User>(
  { expose: true, method: "PUT", path: "/teams/users/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }
    
    if (req.role !== undefined) {
      updates.push(`role = $${paramIndex}`);
      params.push(req.role);
      paramIndex++;
      
      // Update permissions based on new role if not explicitly provided
      if (req.permissions === undefined) {
        updates.push(`permissions = $${paramIndex}`);
        params.push(JSON.stringify(getDefaultPermissions(req.role)));
        paramIndex++;
      }
    }
    
    if (req.status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      params.push(req.status);
      paramIndex++;
    }
    
    if (req.teamId !== undefined) {
      updates.push(`team_id = $${paramIndex}`);
      params.push(req.teamId);
      paramIndex++;
    }
    
    if (req.clientIds !== undefined) {
      updates.push(`client_ids = $${paramIndex}`);
      params.push(JSON.stringify(req.clientIds));
      paramIndex++;
    }
    
    if (req.permissions !== undefined) {
      updates.push(`permissions = $${paramIndex}`);
      params.push(JSON.stringify(req.permissions));
      paramIndex++;
    }

    if (req.onboardingCompleted !== undefined) {
      updates.push(`onboarding_completed = $${paramIndex}`);
      params.push(req.onboardingCompleted);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const user = await teamsDB.rawQueryRow<User>(
      `UPDATE users 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, email, name, role, status, team_id as "teamId", 
                 client_ids as "clientIds", permissions, onboarding_completed as "onboardingCompleted",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, req.id
    );
    
    if (!user) {
      throw APIError.notFound("user not found");
    }
    
    return user;
  }
);

export interface CompleteOnboardingRequest {
  userId: string;
}

// Marks a user's onboarding as complete.
export const completeOnboarding = api<CompleteOnboardingRequest, void>(
  { expose: true, method: "POST", path: "/teams/users/:userId/complete-onboarding" },
  async (req) => {
    await teamsDB.exec`
      UPDATE users SET onboarding_completed = true WHERE id = ${req.userId}
    `;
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

import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { ActivityLog } from "./types";

export interface CreateActivityLogRequest {
  userId: string;
  teamId?: string;
  clientId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
}

export interface ListActivityLogsRequest {
  userId?: Query<string>;
  teamId?: Query<string>;
  clientId?: Query<string>;
  entityType?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListActivityLogsResponse {
  logs: ActivityLog[];
  total: number;
}

// Creates a new activity log entry.
export const createActivityLog = api<CreateActivityLogRequest, ActivityLog>(
  { expose: true, method: "POST", path: "/teams/activity" },
  async (req) => {
    const log = await teamsDB.queryRow<ActivityLog>`
      INSERT INTO activity_logs (user_id, team_id, client_id, action, entity_type, entity_id, details)
      VALUES (${req.userId}, ${req.teamId || null}, ${req.clientId || null}, 
              ${req.action}, ${req.entityType}, ${req.entityId || null}, 
              ${JSON.stringify(req.details || {})})
      RETURNING id, user_id as "userId", team_id as "teamId", client_id as "clientId", 
                action, entity_type as "entityType", entity_id as "entityId", details, timestamp
    `;
    
    if (!log) {
      throw new Error("Failed to create activity log");
    }
    
    return log;
  }
);

// Retrieves activity logs with optional filtering.
export const listActivityLogs = api<ListActivityLogsRequest, ListActivityLogsResponse>(
  { expose: true, method: "GET", path: "/teams/activity" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.userId) {
      whereClause += `WHERE user_id = $${paramIndex}`;
      params.push(req.userId);
      paramIndex++;
    }
    
    if (req.teamId) {
      whereClause += whereClause ? ` AND team_id = $${paramIndex}` : `WHERE team_id = $${paramIndex}`;
      params.push(req.teamId);
      paramIndex++;
    }
    
    if (req.clientId) {
      whereClause += whereClause ? ` AND client_id = $${paramIndex}` : `WHERE client_id = $${paramIndex}`;
      params.push(req.clientId);
      paramIndex++;
    }
    
    if (req.entityType) {
      whereClause += whereClause ? ` AND entity_type = $${paramIndex}` : `WHERE entity_type = $${paramIndex}`;
      params.push(req.entityType);
      paramIndex++;
    }
    
    const logs = await teamsDB.rawQueryAll<ActivityLog>(
      `SELECT id, user_id as "userId", team_id as "teamId", client_id as "clientId", 
              action, entity_type as "entityType", entity_id as "entityId", details, timestamp
       FROM activity_logs ${whereClause}
       ORDER BY timestamp DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM activity_logs ${whereClause}`,
      ...params
    );
    
    return {
      logs,
      total: totalResult?.count || 0
    };
  }
);

import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { projectsDB } from "./db";
import type { Project, ProjectStatus } from "./types";

export interface CreateProjectRequest {
  name: string;
  description?: string;
  teamId: string;
  clientId?: string;
  startDate?: Date;
  endDate?: Date;
}

// Creates a new project.
export const create = api<CreateProjectRequest, Project>(
  { expose: true, method: "POST", path: "/projects" },
  async (req) => {
    const project = await projectsDB.queryRow<Project>`
      INSERT INTO projects (name, description, team_id, client_id, start_date, end_date)
      VALUES (${req.name}, ${req.description || null}, ${req.teamId}, ${req.clientId || null}, ${req.startDate || null}, ${req.endDate || null})
      RETURNING id, name, description, team_id as "teamId", client_id as "clientId", status,
                start_date as "startDate", end_date as "endDate", 
                created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!project) {
      throw APIError.internal("failed to create project");
    }
    
    return project;
  }
);

export interface ListProjectsRequest {
  teamId: Query<string>;
  clientId?: Query<string>;
  status?: Query<ProjectStatus>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListProjectsResponse {
  projects: Project[];
  total: number;
}

// Lists projects for a team.
export const list = api<ListProjectsRequest, ListProjectsResponse>(
  { expose: true, method: "GET", path: "/projects" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "WHERE team_id = $1";
    const params: any[] = [req.teamId];
    let paramIndex = 2;
    
    if (req.clientId) {
      whereClause += ` AND client_id = $${paramIndex}`;
      params.push(req.clientId);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += ` AND status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }
    
    const projects = await projectsDB.rawQueryAll<Project>(
      `SELECT id, name, description, team_id as "teamId", client_id as "clientId", status,
              start_date as "startDate", end_date as "endDate", 
              created_at as "createdAt", updated_at as "updatedAt"
       FROM projects ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await projectsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM projects ${whereClause}`,
      ...params
    );
    
    return {
      projects,
      total: totalResult?.count || 0
    };
  }
);

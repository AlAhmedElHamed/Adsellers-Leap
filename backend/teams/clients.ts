import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { Client } from "./types";

export interface CreateClientRequest {
  name: string;
  description?: string;
  industry?: string;
  contactEmail?: string;
  contactPhone?: string;
  teamId: string;
  assignedUserIds?: string[];
}

export interface ListClientsRequest {
  teamId?: Query<string>;
  assignedUserId?: Query<string>;
  isActive?: Query<boolean>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListClientsResponse {
  clients: Client[];
  total: number;
}

export interface UpdateClientRequest {
  id: string;
  name?: string;
  description?: string;
  industry?: string;
  contactEmail?: string;
  contactPhone?: string;
  assignedUserIds?: string[];
  isActive?: boolean;
}

export interface GetClientRequest {
  id: string;
}

export interface DeleteClientRequest {
  id: string;
}

// Creates a new client.
export const createClient = api<CreateClientRequest, Client>(
  { expose: true, method: "POST", path: "/teams/clients" },
  async (req) => {
    const client = await teamsDB.queryRow<Client>`
      INSERT INTO clients (name, description, industry, contact_email, contact_phone, team_id, assigned_user_ids)
      VALUES (${req.name}, ${req.description || null}, ${req.industry || null}, 
              ${req.contactEmail || null}, ${req.contactPhone || null}, ${req.teamId}, 
              ${JSON.stringify(req.assignedUserIds || [])})
      RETURNING id, name, description, industry, contact_email as "contactEmail", 
                contact_phone as "contactPhone", team_id as "teamId", 
                assigned_user_ids as "assignedUserIds", is_active as "isActive", 
                created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!client) {
      throw APIError.internal("failed to create client");
    }
    
    return client;
  }
);

// Retrieves clients with optional filtering.
export const listClients = api<ListClientsRequest, ListClientsResponse>(
  { expose: true, method: "GET", path: "/teams/clients" },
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
    
    if (req.assignedUserId) {
      whereClause += whereClause 
        ? ` AND assigned_user_ids @> $${paramIndex}::jsonb` 
        : `WHERE assigned_user_ids @> $${paramIndex}::jsonb`;
      params.push(JSON.stringify([req.assignedUserId]));
      paramIndex++;
    }
    
    if (req.isActive !== undefined) {
      whereClause += whereClause ? ` AND is_active = $${paramIndex}` : `WHERE is_active = $${paramIndex}`;
      params.push(req.isActive);
      paramIndex++;
    }
    
    const clients = await teamsDB.rawQueryAll<Client>(
      `SELECT id, name, description, industry, contact_email as "contactEmail", 
              contact_phone as "contactPhone", team_id as "teamId", 
              assigned_user_ids as "assignedUserIds", is_active as "isActive", 
              created_at as "createdAt", updated_at as "updatedAt"
       FROM clients ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM clients ${whereClause}`,
      ...params
    );
    
    return {
      clients,
      total: totalResult?.count || 0
    };
  }
);

// Retrieves a specific client by ID.
export const getClient = api<GetClientRequest, Client>(
  { expose: true, method: "GET", path: "/teams/clients/:id" },
  async (req) => {
    const client = await teamsDB.queryRow<Client>`
      SELECT id, name, description, industry, contact_email as "contactEmail", 
             contact_phone as "contactPhone", team_id as "teamId", 
             assigned_user_ids as "assignedUserIds", is_active as "isActive", 
             created_at as "createdAt", updated_at as "updatedAt"
      FROM clients
      WHERE id = ${req.id}
    `;
    
    if (!client) {
      throw APIError.notFound("client not found");
    }
    
    return client;
  }
);

// Updates an existing client.
export const updateClient = api<UpdateClientRequest, Client>(
  { expose: true, method: "PUT", path: "/teams/clients/:id" },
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
    
    if (req.industry !== undefined) {
      updates.push(`industry = $${paramIndex}`);
      params.push(req.industry);
      paramIndex++;
    }
    
    if (req.contactEmail !== undefined) {
      updates.push(`contact_email = $${paramIndex}`);
      params.push(req.contactEmail);
      paramIndex++;
    }
    
    if (req.contactPhone !== undefined) {
      updates.push(`contact_phone = $${paramIndex}`);
      params.push(req.contactPhone);
      paramIndex++;
    }
    
    if (req.assignedUserIds !== undefined) {
      updates.push(`assigned_user_ids = $${paramIndex}`);
      params.push(JSON.stringify(req.assignedUserIds));
      paramIndex++;
    }
    
    if (req.isActive !== undefined) {
      updates.push(`is_active = $${paramIndex}`);
      params.push(req.isActive);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const client = await teamsDB.rawQueryRow<Client>(
      `UPDATE clients 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, name, description, industry, contact_email as "contactEmail", 
                 contact_phone as "contactPhone", team_id as "teamId", 
                 assigned_user_ids as "assignedUserIds", is_active as "isActive", 
                 created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, req.id
    );
    
    if (!client) {
      throw APIError.notFound("client not found");
    }
    
    return client;
  }
);

// Deletes a client.
export const deleteClient = api<DeleteClientRequest, void>(
  { expose: true, method: "DELETE", path: "/teams/clients/:id" },
  async (req) => {
    const result = await teamsDB.queryRow<{ count: number }>`
      DELETE FROM clients WHERE id = ${req.id}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("client not found");
    }
  }
);

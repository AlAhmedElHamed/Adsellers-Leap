import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { teamsDB } from "./db";
import type { SupportTicket } from "./types";

type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
type TicketPriority = "low" | "medium" | "high" | "urgent";

export interface CreateTicketRequest {
  userId: string;
  teamId?: string;
  subject: string;
  description: string;
  priority?: TicketPriority;
}

// Creates a new support ticket.
export const createTicket = api<CreateTicketRequest, SupportTicket>(
  { expose: true, method: "POST", path: "/teams/support/tickets" },
  async (req) => {
    const ticket = await teamsDB.queryRow<SupportTicket>`
      INSERT INTO support_tickets (user_id, team_id, subject, description, priority)
      VALUES (${req.userId}, ${req.teamId || null}, ${req.subject}, ${req.description}, ${req.priority || 'medium'})
      RETURNING id, user_id as "userId", team_id as "teamId", subject, description, status, priority,
                assigned_to as "assignedTo", created_at as "createdAt", updated_at as "updatedAt"
    `;
    if (!ticket) {
      throw APIError.internal("failed to create support ticket");
    }
    return ticket;
  }
);

export interface ListTicketsRequest {
  status?: Query<TicketStatus>;
  priority?: Query<TicketPriority>;
  userId?: Query<string>;
  teamId?: Query<string>;
  assignedTo?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListTicketsResponse {
  tickets: SupportTicket[];
  total: number;
}

// Retrieves support tickets with optional filtering.
export const listTickets = api<ListTicketsRequest, ListTicketsResponse>(
  { expose: true, method: "GET", path: "/teams/support/tickets" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClauses: string[] = [];
    const params: any[] = [];
    
    if (req.status) {
      params.push(req.status);
      whereClauses.push(`status = $${params.length}`);
    }
    if (req.priority) {
      params.push(req.priority);
      whereClauses.push(`priority = $${params.length}`);
    }
    if (req.userId) {
      params.push(req.userId);
      whereClauses.push(`user_id = $${params.length}`);
    }
    if (req.teamId) {
      params.push(req.teamId);
      whereClauses.push(`team_id = $${params.length}`);
    }
    if (req.assignedTo) {
      params.push(req.assignedTo);
      whereClauses.push(`assigned_to = $${params.length}`);
    }
    
    const whereClause = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";
    
    const tickets = await teamsDB.rawQueryAll<SupportTicket>(
      `SELECT id, user_id as "userId", team_id as "teamId", subject, description, status, priority,
              assigned_to as "assignedTo", created_at as "createdAt", updated_at as "updatedAt"
       FROM support_tickets ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      ...params, limit, offset
    );
    
    const totalResult = await teamsDB.rawQueryRow<{ count: string }>(
      `SELECT COUNT(*) as count FROM support_tickets ${whereClause}`,
      ...params
    );
    
    return {
      tickets,
      total: parseInt(totalResult?.count || "0", 10)
    };
  }
);

export interface GetTicketRequest {
  id: string;
}

// Retrieves a specific support ticket by ID.
export const getTicket = api<GetTicketRequest, SupportTicket>(
  { expose: true, method: "GET", path: "/teams/support/tickets/:id" },
  async ({ id }) => {
    const ticket = await teamsDB.queryRow<SupportTicket>`
      SELECT id, user_id as "userId", team_id as "teamId", subject, description, status, priority,
             assigned_to as "assignedTo", created_at as "createdAt", updated_at as "updatedAt"
      FROM support_tickets
      WHERE id = ${id}
    `;
    if (!ticket) {
      throw APIError.notFound("support ticket not found");
    }
    return ticket;
  }
);

export interface UpdateTicketRequest {
  id: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: string;
}

// Updates a support ticket.
export const updateTicket = api<UpdateTicketRequest, SupportTicket>(
  { expose: true, method: "PUT", path: "/teams/support/tickets/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    
    if (req.status) {
      params.push(req.status);
      updates.push(`status = $${params.length}`);
    }
    if (req.priority) {
      params.push(req.priority);
      updates.push(`priority = $${params.length}`);
    }
    if (req.assignedTo !== undefined) {
      params.push(req.assignedTo);
      updates.push(`assigned_to = $${params.length}`);
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    params.push(req.id);
    
    const ticket = await teamsDB.rawQueryRow<SupportTicket>(
      `UPDATE support_tickets
       SET ${updates.join(", ")}
       WHERE id = $${params.length}
       RETURNING id, user_id as "userId", team_id as "teamId", subject, description, status, priority,
                 assigned_to as "assignedTo", created_at as "createdAt", updated_at as "updatedAt"`,
      ...params
    );
    
    if (!ticket) {
      throw APIError.notFound("support ticket not found");
    }
    return ticket;
  }
);

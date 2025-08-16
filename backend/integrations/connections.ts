import { api, APIError } from "encore.dev/api";
import { integrationsDB } from "./db";
import type { Connection, Platform } from "./types";

export interface ListConnectionsResponse {
  connections: Connection[];
}

// Lists all connections for the current user.
export const listConnections = api<void, ListConnectionsResponse>(
  { expose: true, method: "GET", path: "/integrations/connections" },
  async () => {
    // In a real app, you would get the user ID from auth context.
    const userId = "demo-user-id";
    
    const connections = await integrationsDB.queryAll<Connection>`
      SELECT platform, status, expires_at as "expiresAt", created_at as "createdAt"
      FROM connections
      WHERE user_id = ${userId}
    `;
    
    return { connections };
  }
);

export interface DisconnectRequest {
  platform: Platform;
}

// Disconnects a platform integration.
export const disconnect = api<DisconnectRequest, void>(
  { expose: true, method: "POST", path: "/integrations/disconnect" },
  async (req) => {
    // In a real app, you would get the user ID from auth context.
    const userId = "demo-user-id";
    
    await integrationsDB.exec`
      DELETE FROM connections
      WHERE user_id = ${userId} AND platform = ${req.platform}
    `;
  }
);

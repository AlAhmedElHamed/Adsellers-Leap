import { api, APIError } from "encore.dev/api";
import { integrationsDB } from "./db";
import type { Connection, Platform, ConnectionStatus } from "./types";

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

export interface PlatformStatus {
  platform: Platform;
  status: ConnectionStatus;
  connectedAccounts: number;
}

export interface PlatformStatusesResponse {
  statuses: PlatformStatus[];
}

// Gets the status of all platform integrations. For system monitoring.
export const getPlatformStatuses = api<void, PlatformStatusesResponse>({
  method: "GET",
  path: "/integrations/platform-statuses",
}, async () => {
  const results = await integrationsDB.queryAll<{ platform: Platform; status: ConnectionStatus; count: string }>`
    SELECT platform, status, COUNT(*) as count
    FROM connections
    GROUP BY platform, status
  `;

  const platformMap = new Map<Platform, { connected: number; error: number }>();

  for (const res of results) {
    if (!platformMap.has(res.platform)) {
      platformMap.set(res.platform, { connected: 0, error: 0 });
    }
    const counts = platformMap.get(res.platform)!;
    if (res.status === 'connected') {
      counts.connected = parseInt(res.count, 10);
    } else if (res.status === 'error') {
      counts.error = parseInt(res.count, 10);
    }
  }

  const allPlatforms: Platform[] = ["google", "facebook", "tiktok", "snapchat", "linkedin"];
  const statuses: PlatformStatus[] = allPlatforms.map(p => {
    const counts = platformMap.get(p) || { connected: 0, error: 0 };
    let status: ConnectionStatus = 'disconnected';
    if (counts.error > 0) {
      status = 'error';
    } else if (counts.connected > 0) {
      status = 'connected';
    }
    return {
      platform: p,
      status,
      connectedAccounts: counts.connected,
    };
  });

  return { statuses };
});

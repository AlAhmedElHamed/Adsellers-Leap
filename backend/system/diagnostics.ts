import { api } from "encore.dev/api";
import { systemDB } from "./db";
import type { SystemHealth, ErrorLog, ServiceStatus } from "./types";
import { integrations } from "~encore/clients";

// Gets the current system health and performance metrics.
export const getSystemHealth = api<void, SystemHealth>(
  { expose: true, method: "GET", path: "/system/health" },
  async () => {
    // In a real application, you would gather this data from your monitoring tools.
    // For now, we use placeholders and call other services for their status.
    
    let overallStatus: ServiceStatus = "operational";
    
    // Check integrations status
    const integrationStatuses = await integrations.getPlatformStatuses();
    const serviceHealth: SystemHealth['serviceHealth'] = integrationStatuses.statuses.map(s => {
      let status: ServiceStatus = "operational";
      if (s.status === 'error') {
        status = 'partial_outage';
        overallStatus = 'degraded_performance';
      } else if (s.status === 'disconnected' && s.connectedAccounts === 0) {
        // This is not really an outage, but we can report it.
      }
      return { name: s.platform, status };
    });

    // Add other services (mocked for now)
    const otherServices = [
      { name: "campaigns", status: "operational" },
      { name: "ai", status: "degraded_performance" },
      { name: "analytics", status: "operational" },
      { name: "notifications", status: "operational" },
      { name: "billing", status: "operational" },
    ];
    
    for (const s of otherServices) {
      if (s.status !== 'operational') {
        overallStatus = 'degraded_performance';
      }
      serviceHealth.push(s as { name: string; status: ServiceStatus });
    }

    return {
      status: overallStatus,
      databaseConnections: {
        active: 50, // Placeholder
        max: 200,
      },
      apiGateway: {
        p95Latency: 120, // in ms, Placeholder
        errorRate: 0.01, // as a percentage, Placeholder
      },
      serviceHealth,
      lastChecked: new Date(),
    };
  }
);

export interface ListErrorLogsRequest {
  limit?: number;
  offset?: number;
  serviceName?: string;
}

export interface ListErrorLogsResponse {
  logs: ErrorLog[];
  total: number;
}

// Lists error logs from the system.
export const listErrorLogs = api<ListErrorLogsRequest, ListErrorLogsResponse>(
  { expose: true, method: "GET", path: "/system/errors" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;

    if (req.serviceName) {
      whereClause = `WHERE service_name = $${paramIndex}`;
      params.push(req.serviceName);
      paramIndex++;
    }

    const logs = await systemDB.rawQueryAll<ErrorLog>(
      `SELECT id, service_name as "serviceName", message, stack_trace as "stackTrace", details, timestamp
       FROM error_logs
       ${whereClause}
       ORDER BY timestamp DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );

    const totalResult = await systemDB.rawQueryRow<{ count: string }>(
      `SELECT COUNT(*) as count FROM error_logs ${whereClause}`,
      ...params
    );

    // For demo purposes, if no logs, insert some.
    if (logs.length === 0 && !req.serviceName) {
      await systemDB.exec`
        INSERT INTO error_logs (service_name, message, stack_trace, details) VALUES
        ('ai', 'Failed to connect to OpenAI API', 'Error: connect ECONNREFUSED 127.0.0.1:80 at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1187:16)', '{"api": "OpenAI", "attempt": 3}'),
        ('notifications', 'Failed to send email notification', 'Error: Invalid API Key provided to Mailgun', '{"recipient": "test@example.com"}'),
        ('integrations', 'Facebook token expired', 'OAuthError: The access token has expired', '{"platform": "facebook", "userId": "user-123"}')
      `;
      // Re-query
      const newLogs = await systemDB.rawQueryAll<ErrorLog>(
        `SELECT id, service_name as "serviceName", message, stack_trace as "stackTrace", details, timestamp
         FROM error_logs
         ORDER BY timestamp DESC
         LIMIT $1 OFFSET $2`,
        limit, offset
      );
      const newTotal = await systemDB.rawQueryRow<{ count: string }>(
        `SELECT COUNT(*) as count FROM error_logs`
      );
      return {
        logs: newLogs,
        total: parseInt(newTotal?.count || "0", 10),
      };
    }

    return {
      logs,
      total: parseInt(totalResult?.count || "0", 10),
    };
  }
);

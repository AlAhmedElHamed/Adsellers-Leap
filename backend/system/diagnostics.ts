import { api } from "encore.dev/api";
import { systemDB } from "./db";
import type { SystemHealth, ErrorLog } from "./types";

// Gets the current system health and performance metrics.
export const getSystemHealth = api<void, SystemHealth>(
  { expose: true, method: "GET", path: "/system/health" },
  async () => {
    // This is a placeholder implementation.
    // In a real application, you would gather this data from your monitoring tools.
    return {
      status: "operational",
      databaseConnections: {
        active: 50,
        max: 200,
      },
      apiGateway: {
        p95Latency: 120, // in ms
        errorRate: 0.01, // as a percentage
      },
      serviceHealth: [
        { name: "campaigns", status: "operational" },
        { name: "ai", status: "operational" },
        { name: "analytics", status: "operational" },
        { name: "notifications", status: "degraded_performance" },
        { name: "billing", status: "operational" },
      ],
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
    // This is a placeholder implementation.
    const logs: ErrorLog[] = [
      {
        id: 1,
        serviceName: "ai",
        message: "Failed to connect to OpenAI API",
        stackTrace: "...",
        timestamp: new Date(),
      },
      {
        id: 2,
        serviceName: "notifications",
        message: "Failed to send email notification",
        stackTrace: "...",
        timestamp: new Date(Date.now() - 60 * 1000),
      },
    ];
    
    return {
      logs,
      total: logs.length,
    };
  }
);

export type ServiceStatus = "operational" | "degraded_performance" | "partial_outage" | "major_outage";

export interface SystemHealth {
  status: ServiceStatus;
  databaseConnections: {
    active: number;
    max: number;
  };
  apiGateway: {
    p95Latency: number;
    errorRate: number;
  };
  serviceHealth: Array<{
    name: string;
    status: ServiceStatus;
  }>;
  lastChecked: Date;
}

export interface ErrorLog {
  id: number;
  serviceName: string;
  message: string;
  stackTrace?: string;
  details?: any;
  timestamp: Date;
}

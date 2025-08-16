import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HeartPulse, CheckCircle, AlertTriangle, Server, Plug } from "lucide-react";

export default function SystemHealthMonitor() {
  const { data, isLoading } = useQuery({
    queryKey: ["system-health"],
    queryFn: () => backend.system.getSystemHealth(),
    refetchInterval: 60000, // Refetch every minute
  });

  if (isLoading) {
    return <div>Loading system health...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational": return "bg-green-100 text-green-800";
      case "degraded_performance": return "bg-yellow-100 text-yellow-800";
      case "partial_outage": return "bg-orange-100 text-orange-800";
      case "major_outage": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational": return <CheckCircle className="h-4 w-4 text-green-600" />;
      default: return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  const isIntegration = (name: string) => ["google", "facebook", "tiktok", "snapchat", "linkedin"].includes(name);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeartPulse className="h-5 w-5" />
          System Health
        </CardTitle>
        <CardDescription>
          Real-time status of platform services. Last checked: {data?.lastChecked ? new Date(data.lastChecked).toLocaleTimeString() : 'N/A'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <span className="font-medium">Overall Status</span>
          <div className="flex items-center gap-2">
            {getStatusIcon(data?.status || "")}
            <span className="font-semibold capitalize">
              {data?.status.replace(/_/g, " ") || "Unknown"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium">API Gateway</h4>
            <p className="text-sm text-muted-foreground">P95 Latency: {data?.apiGateway.p95Latency}ms</p>
            <p className="text-sm text-muted-foreground">Error Rate: {data?.apiGateway.errorRate}%</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Database</h4>
            <p className="text-sm text-muted-foreground">Connections: {data?.databaseConnections.active} / {data?.databaseConnections.max}</p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Service Status</h4>
          {data?.serviceHealth.map(service => (
            <div key={service.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isIntegration(service.name) ? <Plug className="h-4 w-4 text-muted-foreground" /> : <Server className="h-4 w-4 text-muted-foreground" />}
                <span className="capitalize">{service.name}</span>
              </div>
              <Badge className={getStatusColor(service.status)}>
                {service.status.replace(/_/g, " ")}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

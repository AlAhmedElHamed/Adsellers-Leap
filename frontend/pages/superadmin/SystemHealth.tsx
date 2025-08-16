import SystemHealthMonitor from "../../components/system/SystemHealthMonitor";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function SystemHealth() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Health & Diagnostics</h1>
        <p className="text-muted-foreground">
          Monitor the real-time status of all platform services and integrations.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SystemHealthMonitor />
        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Error Logs
            </CardTitle>
            <CardDescription>
              Recent system errors and exceptions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted-foreground">Error log viewer coming soon.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

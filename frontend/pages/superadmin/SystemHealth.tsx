import SystemHealthMonitor from "../../components/system/SystemHealthMonitor";
import ErrorLogViewer from "../../components/system/ErrorLogViewer";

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
        <ErrorLogViewer />
      </div>
    </div>
  );
}

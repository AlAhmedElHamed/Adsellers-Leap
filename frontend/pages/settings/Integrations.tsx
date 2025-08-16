import ConnectionManager from "../../components/integrations/ConnectionManager";

export default function Integrations() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Integrations</h1>
        <p className="text-muted-foreground">
          Connect your advertising accounts to get started.
        </p>
      </div>
      <ConnectionManager />
    </div>
  );
}

import NotificationSettings from "../components/NotificationSettings";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application preferences and notification settings
        </p>
      </div>

      <div className="grid gap-6">
        <NotificationSettings />
      </div>
    </div>
  );
}

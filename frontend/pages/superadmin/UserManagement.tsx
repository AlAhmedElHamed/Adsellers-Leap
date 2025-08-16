import UserDirectory from "../../components/admin/UserDirectory";

export default function UserManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">
          View, manage, and configure all users on the platform.
        </p>
      </div>
      <UserDirectory />
    </div>
  );
}

import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { UserRole } from "~backend/teams/types";
import RoleDashboard from "../components/RoleDashboard";

export default function Dashboard() {
  // For demo purposes, allow switching between roles
  // In a real app, this would come from authentication context
  const [selectedRole, setSelectedRole] = useState<UserRole>("media_buyer");
  const currentUserId = "demo-user-id";

  return (
    <div className="space-y-6">
      {/* Role Selector for Demo */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Demo Mode</CardTitle>
          <CardDescription className="text-blue-700">
            Select a user role to see the corresponding dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="role-select">User Role</Label>
            <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as UserRole)}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="superadmin">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Super Admin</span>
                    <span className="text-xs text-muted-foreground">Platform management & billing</span>
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Admin</span>
                    <span className="text-xs text-muted-foreground">Agency oversight & support</span>
                  </div>
                </SelectItem>
                <SelectItem value="agency">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Agency</span>
                    <span className="text-xs text-muted-foreground">Team & client management</span>
                  </div>
                </SelectItem>
                <SelectItem value="media_buyer">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Media Buyer</span>
                    <span className="text-xs text-muted-foreground">Campaign creation & optimization</span>
                  </div>
                </SelectItem>
                <SelectItem value="support">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Tech Support</span>
                    <span className="text-xs text-muted-foreground">Customer assistance & diagnostics</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Role-based Dashboard */}
      <RoleDashboard userRole={selectedRole} userId={currentUserId} />
    </div>
  );
}

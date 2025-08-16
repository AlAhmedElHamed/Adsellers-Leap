import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import type { UserRole } from "~backend/teams/types";
import SuperAdminDashboard from "./SuperAdminDashboard";
import AdminDashboard from "./AdminDashboard";
import AgencyDashboard from "./AgencyDashboard";
import MediaBuyerDashboard from "./MediaBuyerDashboard";
import SupportDashboard from "./SupportDashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

interface RoleDashboardProps {
  userRole: UserRole;
  userId: string;
}

export default function RoleDashboard({ userRole, userId }: RoleDashboardProps) {
  // For demo purposes, we'll use the userRole prop directly
  // In a real app, this would come from authentication context
  
  switch (userRole) {
    case "superadmin":
      return <SuperAdminDashboard />;
    
    case "admin":
      return <AdminDashboard />;
    
    case "agency":
      return <AgencyDashboard currentUserId={userId} />;
    
    case "media_buyer":
      return <MediaBuyerDashboard />;
    
    case "support":
      return <SupportDashboard />;
    
    default:
      return (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              Your role does not have access to this dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Please contact your administrator for access.
            </p>
          </CardContent>
        </Card>
      );
  }
}

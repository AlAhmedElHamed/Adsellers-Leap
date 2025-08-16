import { Badge } from "@/components/ui/badge";
import type { UserRole } from "~backend/teams/types";
import { Crown, Shield, Users, Settings, Building } from "lucide-react";

interface UserRoleIndicatorProps {
  role: UserRole;
  size?: "sm" | "md" | "lg";
}

export default function UserRoleIndicator({ role, size = "md" }: UserRoleIndicatorProps) {
  const getRoleConfig = (role: UserRole) => {
    const baseStyle = "bg-slate-100 text-slate-700";
    switch (role) {
      case "superadmin":
        return { label: "Super Admin", color: baseStyle, icon: Crown, description: "Full system access" };
      case "admin":
        return { label: "Admin", color: baseStyle, icon: Shield, description: "Full system access" };
      case "agency":
        return { label: "Agency", color: baseStyle, icon: Building, description: "Team & client management" };
      case "media_buyer":
        return { label: "Media Buyer", color: baseStyle, icon: Users, description: "Campaign execution" };
      case "support":
        return { label: "Support", color: baseStyle, icon: Settings, description: "Support & assistance" };
      default:
        return { label: "User", color: baseStyle, icon: Users, description: "Basic access" };
    }
  };

  const config = getRoleConfig(role);
  const Icon = config.icon;
  
  const iconSize = size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize = size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm";

  return (
    <Badge className={`${config.color} ${textSize}`} title={config.description}>
      <Icon className={`mr-1 ${iconSize}`} />
      {config.label}
    </Badge>
  );
}

import { Badge } from "@/components/ui/badge";
import type { UserRole } from "~backend/teams/types";
import { Crown, Shield, Users, Settings } from "lucide-react";

interface UserRoleIndicatorProps {
  role: UserRole;
  size?: "sm" | "md" | "lg";
}

export default function UserRoleIndicator({ role, size = "md" }: UserRoleIndicatorProps) {
  const getRoleConfig = (role: UserRole) => {
    switch (role) {
      case "admin":
        return {
          label: "Admin",
          color: "bg-red-100 text-red-800",
          icon: Crown,
          description: "Full system access"
        };
      case "agency":
        return {
          label: "Agency",
          color: "bg-purple-100 text-purple-800",
          icon: Shield,
          description: "Team & client management"
        };
      case "media_buyer":
        return {
          label: "Media Buyer",
          color: "bg-blue-100 text-blue-800",
          icon: Users,
          description: "Campaign execution"
        };
      case "support":
        return {
          label: "Support",
          color: "bg-green-100 text-green-800",
          icon: Settings,
          description: "Support & assistance"
        };
      default:
        return {
          label: "User",
          color: "bg-gray-100 text-gray-800",
          icon: Users,
          description: "Basic access"
        };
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

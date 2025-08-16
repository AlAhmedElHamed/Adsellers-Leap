import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Target, 
  Users, 
  TrendingUp, 
  Menu,
  Search,
  Settings,
  UserCheck,
  Shield,
  Database,
  MessageSquare,
  LogOut,
  User,
  Briefcase,
  HeartPulse,
  CreditCard,
  Plug,
  Palette,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationBell from "./NotificationBell";
import LanguageSwitcher from "./LanguageSwitcher";
import UserRoleIndicator from "./UserRoleIndicator";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../hooks/useI18n";
import type { UserRole, UserPermissions } from "~backend/teams/types";
import Logo from "./Logo";

interface LayoutProps {
  children: ReactNode;
}

interface NavigationItem {
  name: string;
  nameKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  permission?: keyof UserPermissions;
}

const getNavigation = (user: ReturnType<typeof useAuth>['user']): NavigationItem[] => {
  if (!user) return [];
  const allNavItems: NavigationItem[] = [
    // Super Admin
    { name: "Dashboard", nameKey: "nav.dashboard", href: "/superadmin", icon: BarChart3, roles: ["superadmin"], permission: "canManagePlatform" },
    { name: "User Management", nameKey: "nav.userManagement", href: "/superadmin/users", icon: Users, roles: ["superadmin"], permission: "canManagePlatform" },
    { name: "System Health", nameKey: "nav.systemHealth", href: "/superadmin/health", icon: HeartPulse, roles: ["superadmin"], permission: "canViewSystemMetrics" },
    
    // Admin
    { name: "Dashboard", nameKey: "nav.dashboard", href: "/admin", icon: BarChart3, roles: ["admin"], permission: "canManageAllAgencies" },
    
    // Agency
    { name: "Dashboard", nameKey: "nav.dashboard", href: "/agency", icon: BarChart3, roles: ["agency"] },
    { name: "Campaigns", nameKey: "nav.campaigns", href: "/agency/campaigns", icon: Target, roles: ["agency"], permission: "canCreateCampaigns" },
    { name: "Projects", nameKey: "nav.projects", href: "/agency/projects", icon: Briefcase, roles: ["agency"], permission: "canManageClients" },
    { name: "Leads", nameKey: "nav.leads", href: "/agency/leads", icon: Users, roles: ["agency"], permission: "canManageLeads" },
    { name: "Analytics", nameKey: "nav.analytics", href: "/agency/analytics", icon: TrendingUp, roles: ["agency"], permission: "canViewAnalytics" },
    { name: "Team", nameKey: "nav.team", href: "/agency/team", icon: UserCheck, roles: ["agency"], permission: "canManageTeam" },
    
    // Media Buyer
    { name: "Dashboard", nameKey: "nav.dashboard", href: "/media_buyer", icon: BarChart3, roles: ["media_buyer"] },
    { name: "Campaigns", nameKey: "nav.campaigns", href: "/media_buyer/campaigns", icon: Target, roles: ["media_buyer"], permission: "canCreateCampaigns" },
    { name: "Creative Studio", nameKey: "nav.creativeStudio", href: "/media_buyer/creative", icon: Palette, roles: ["media_buyer"], permission: "canUseAI" },
    { name: "Optimization", nameKey: "nav.optimization", href: "/media_buyer/optimization", icon: Lightbulb, roles: ["media_buyer"], permission: "canUseAI" },
    { name: "Leads", nameKey: "nav.leads", href: "/media_buyer/leads", icon: Users, roles: ["media_buyer"], permission: "canManageLeads" },
    { name: "Analytics", nameKey: "nav.analytics", href: "/media_buyer/analytics", icon: TrendingUp, roles: ["media_buyer"], permission: "canViewAnalytics" },
    
    // Support
    { name: "Dashboard", nameKey: "nav.dashboard", href: "/support", icon: BarChart3, roles: ["support"], permission: "canAccessSupport" },
    
    // Shared
    { name: "Settings", nameKey: "nav.settings", href: "/settings", icon: Settings, roles: ["superadmin", "admin", "agency", "media_buyer", "support"] },
  ];

  return allNavItems.filter(item => {
    if (!item.roles.includes(user.role)) {
      return false;
    }
    if (item.permission && !user.permissions[item.permission]) {
      return false;
    }
    return true;
  });
};

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t, isRTL } = useI18n();

  if (!user) {
    return null; // Or a loading spinner, or redirect
  }

  const navigation = getNavigation(user);

  const handleLogout = () => {
    logout();
  };

  const NavItems = () => (
    <>
      {navigation.map((item) => {
        const isActive = location.pathname === item.href || (item.href !== `/${user.role}` && location.pathname.startsWith(item.href));
        return (
          <Link
            key={item.name}
            to={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-slate-100 text-[#025964] font-semibold"
                : "text-slate-700 hover:bg-slate-100 hover:text-[#025964]",
              isRTL && "flex-row-reverse"
            )}
            onClick={() => setMobileMenuOpen(false)}
          >
            <item.icon className="h-4 w-4" />
            {t(item.nameKey)}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className={cn("min-h-screen bg-slate-50", isRTL && "rtl")}>
      {/* Desktop Sidebar */}
      <div className={cn(
        "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col",
        isRTL ? "lg:right-0" : "lg:left-0"
      )}>
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4 border-r border-slate-200">
          <div className="flex h-16 shrink-0 items-center">
            <Logo />
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  <NavItems />
                </ul>
              </li>
              <li className="mt-auto">
                <div className={cn(
                  "flex items-center gap-x-4 px-2 py-3 text-sm font-semibold leading-6 text-gray-900",
                  isRTL && "flex-row-reverse"
                )}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user.name}
                    </p>
                    <UserRoleIndicator role={user.role} size="sm" />
                  </div>
                </div>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile Header */}
      <div className={cn(
        "sticky top-0 z-40 flex items-center gap-x-6 bg-white px-4 py-4 shadow-sm sm:px-6 lg:hidden",
        isRTL && "flex-row-reverse"
      )}>
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side={isRTL ? "right" : "left"} className="w-72">
            <div className="flex h-16 shrink-0 items-center">
              <Logo />
            </div>
            <nav className="flex flex-1 flex-col mt-6">
              <ul role="list" className="flex flex-1 flex-col gap-y-7">
                <li>
                  <ul role="list" className="-mx-2 space-y-1">
                    <NavItems />
                  </ul>
                </li>
                <li className="mt-auto">
                  <div className={cn(
                    "flex items-center gap-x-4 px-2 py-3 text-sm font-semibold leading-6 text-gray-900",
                    isRTL && "flex-row-reverse"
                  )}>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {user.name}
                      </p>
                      <UserRoleIndicator role={user.role} size="sm" />
                    </div>
                  </div>
                </li>
              </ul>
            </nav>
          </SheetContent>
        </Sheet>
        <div className="flex-1 text-sm font-semibold leading-6 text-gray-900">
          <Logo />
        </div>
      </div>

      {/* Main Content */}
      <div className={cn("lg:pl-72", isRTL && "lg:pl-0 lg:pr-72")}>
        {/* Top Header */}
        <div className={cn(
          "sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8",
          isRTL && "flex-row-reverse"
        )}>
          <div className={cn("flex flex-1 gap-x-4 self-stretch lg:gap-x-6", isRTL && "flex-row-reverse")}>
            <div className="relative flex flex-1">
              <Search className={cn(
                "pointer-events-none absolute inset-y-0 h-full w-5 text-gray-400",
                isRTL ? "right-0 pr-3" : "left-0 pl-3"
              )} />
              <Input
                className={cn(
                  "block h-full w-full border-0 py-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm",
                  isRTL ? "pr-10 pl-0" : "pl-10 pr-0"
                )}
                placeholder={t("common.search") + "..."}
                type="search"
              />
            </div>
            <div className={cn("flex items-center gap-x-4 lg:gap-x-6", isRTL && "flex-row-reverse")}>
              <LanguageSwitcher />
              <NotificationBell />
              
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align={isRTL ? "start" : "end"} forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                      <div className="pt-1">
                        <UserRoleIndicator role={user.role} size="sm" />
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/settings" className="cursor-pointer">
                      <User className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                      <span>{t("nav.profile")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings/billing" className="cursor-pointer">
                      <CreditCard className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                      <span>{t("nav.billing")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings/integrations" className="cursor-pointer">
                      <Plug className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                      <span>{t("nav.integrations")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                    <LogOut className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                    <span>{t("nav.logout")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

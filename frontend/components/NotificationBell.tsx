import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bell, 
  Check, 
  CheckCheck, 
  AlertTriangle, 
  AlertCircle, 
  Info,
  DollarSign,
  Target,
  Activity,
  Settings,
  X,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications } from "../hooks/useNotifications";
import { useI18n } from "../hooks/useI18n";
import type { Notification, NotificationType } from "~backend/notifications/types";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { 
    notifications, 
    unreadCount, 
    isLoading, 
    markAsRead, 
    markAllAsRead 
  } = useNotifications();
  const { t, isRTL } = useI18n();

  // Categorize notifications
  const budgetNotifications = notifications.filter(n => 
    n.type.includes("budget") || n.type === "budget_warning" || n.type === "budget_critical" || n.type === "budget_exceeded"
  );
  const campaignNotifications = notifications.filter(n => 
    n.type === "campaign_completed" || n.title.toLowerCase().includes("campaign")
  );
  const teamNotifications = notifications.filter(n => 
    n.title.toLowerCase().includes("team") || n.title.toLowerCase().includes("member")
  );
  const systemNotifications = notifications.filter(n => 
    !budgetNotifications.includes(n) && !campaignNotifications.includes(n) && !teamNotifications.includes(n)
  );

  const getNotificationIcon = (type: NotificationType, severity: string) => {
    switch (type) {
      case "budget_warning":
      case "budget_critical":
      case "budget_exceeded":
        return <DollarSign className="h-4 w-4" />;
      case "campaign_completed":
        return <Target className="h-4 w-4" />;
      default:
        switch (severity) {
          case "critical":
            return <AlertCircle className="h-4 w-4" />;
          case "warning":
            return <AlertTriangle className="h-4 w-4" />;
          default:
            return <Info className="h-4 w-4" />;
        }
    }
  };

  const getNotificationColor = (type: NotificationType, severity: string) => {
    switch (type) {
      case "budget_warning":
        return "border-l-yellow-500 bg-yellow-50";
      case "budget_critical":
      case "budget_exceeded":
        return "border-l-red-500 bg-red-50";
      case "campaign_completed":
        return "border-l-green-500 bg-green-50";
      default:
        switch (severity) {
          case "critical":
            return "border-l-red-500 bg-red-50";
          case "warning":
            return "border-l-yellow-500 bg-yellow-50";
          default:
            return "border-l-blue-500 bg-blue-50";
        }
    }
  };

  const getIconColor = (type: NotificationType, severity: string) => {
    switch (type) {
      case "budget_warning":
        return "text-yellow-600";
      case "budget_critical":
      case "budget_exceeded":
        return "text-red-600";
      case "campaign_completed":
        return "text-green-600";
      default:
        switch (severity) {
          case "critical":
            return "text-red-500";
          case "warning":
            return "text-yellow-500";
          default:
            return "text-blue-500";
        }
    }
  };

  const handleMarkRead = (notificationId: number) => {
    markAsRead(notificationId);
  };

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const NotificationItem = ({ notification }: { notification: Notification }) => (
    <div
      className={cn(
        "p-3 rounded-lg border-l-4 transition-colors group",
        getNotificationColor(notification.type, notification.severity),
        !notification.read && "bg-opacity-100",
        notification.read && "bg-opacity-50",
        isRTL && "border-r-4 border-l-0"
      )}
    >
      <div className={cn("flex items-start justify-between gap-2", isRTL && "flex-row-reverse")}>
        <div className={cn("flex items-start gap-2 flex-1", isRTL && "flex-row-reverse")}>
          <div className={cn("mt-0.5", getIconColor(notification.type, notification.severity))}>
            {getNotificationIcon(notification.type, notification.severity)}
          </div>
          <div className="flex-1 min-w-0">
            <p className={cn(
              "text-sm font-medium",
              !notification.read && "font-semibold"
            )}>
              {notification.title}
            </p>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {notification.message}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(notification.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <div className={cn("flex items-center gap-1", isRTL && "flex-row-reverse")}>
          {!notification.read && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleMarkRead(notification.id)}
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              title={t("notifications.markAsRead")}
            >
              <Check className="h-3 w-3" />
            </Button>
          )}
          {!notification.read && (
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
          )}
        </div>
      </div>
    </div>
  );

  const NotificationList = ({ notifications: notifs }: { notifications: Notification[] }) => (
    <div className="space-y-2">
      {notifs.length === 0 ? (
        <div className="p-4 text-center text-muted-foreground">
          {t("notifications.noNotifications")}
        </div>
      ) : (
        notifs.map((notification) => (
          <NotificationItem key={notification.id} notification={notification} />
        ))
      )}
    </div>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className={cn(
                "absolute h-5 w-5 flex items-center justify-center p-0 text-xs",
                isRTL ? "-top-2 -left-2" : "-top-2 -right-2"
              )}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align={isRTL ? "start" : "end"}>
        <div className={cn("flex items-center justify-between p-4 border-b", isRTL && "flex-row-reverse")}>
          <h3 className="font-semibold">{t("notifications.title")}</h3>
          <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllRead}
              >
                <CheckCheck className={cn("h-4 w-4", isRTL ? "ml-1" : "mr-1")} />
                {t("notifications.markAllRead")}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("notifications.noNotifications")}</p>
            <p className="text-xs mt-1">You'll see important updates here</p>
          </div>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5 rounded-none border-b">
              <TabsTrigger value="all" className="text-xs">
                {t("common.all")}
                {unreadCount > 0 && (
                  <Badge variant="secondary" className={cn("h-4 w-4 p-0 text-xs", isRTL ? "mr-1" : "ml-1")}>
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="budget" className="text-xs">
                <DollarSign className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
                Budget
                {budgetNotifications.filter(n => !n.read).length > 0 && (
                  <Badge variant="secondary" className={cn("h-4 w-4 p-0 text-xs", isRTL ? "mr-1" : "ml-1")}>
                    {budgetNotifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="campaigns" className="text-xs">
                <Target className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
                Campaigns
                {campaignNotifications.filter(n => !n.read).length > 0 && (
                  <Badge variant="secondary" className={cn("h-4 w-4 p-0 text-xs", isRTL ? "mr-1" : "ml-1")}>
                    {campaignNotifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="team" className="text-xs">
                <Users className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
                Team
                {teamNotifications.filter(n => !n.read).length > 0 && (
                  <Badge variant="secondary" className={cn("h-4 w-4 p-0 text-xs", isRTL ? "mr-1" : "ml-1")}>
                    {teamNotifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="system" className="text-xs">
                <Settings className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
                System
                {systemNotifications.filter(n => !n.read).length > 0 && (
                  <Badge variant="secondary" className={cn("h-4 w-4 p-0 text-xs", isRTL ? "mr-1" : "ml-1")}>
                    {systemNotifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-80">
              <TabsContent value="all" className="p-2 mt-0">
                <NotificationList notifications={notifications} />
              </TabsContent>

              <TabsContent value="budget" className="p-2 mt-0">
                <NotificationList notifications={budgetNotifications} />
              </TabsContent>

              <TabsContent value="campaigns" className="p-2 mt-0">
                <NotificationList notifications={campaignNotifications} />
              </TabsContent>

              <TabsContent value="team" className="p-2 mt-0">
                <NotificationList notifications={teamNotifications} />
              </TabsContent>

              <TabsContent value="system" className="p-2 mt-0">
                <NotificationList notifications={systemNotifications} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        )}

        <div className="p-3 border-t bg-gray-50">
          <Button variant="ghost" size="sm" className="w-full text-xs" asChild>
            <a href="/settings">
              <Settings className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
              {t("notifications.settings")}
            </a>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

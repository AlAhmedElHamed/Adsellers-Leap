import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Settings, Save, Bell, Volume2, Monitor, Mail } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import { useI18n } from "../hooks/useI18n";
import { cn } from "@/lib/utils";

export default function NotificationSettings() {
  const { 
    preferences, 
    updatePreferences, 
    requestPermission, 
    hasPermission 
  } = useNotifications();
  const { toast } = useToast();
  const { t, isRTL } = useI18n();
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call to save preferences
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: t("common.success"),
        description: "Notification preferences have been saved.",
      });
    } catch (error) {
      toast({
        title: t("common.error"),
        description: "Failed to save notification preferences.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    if (granted) {
      toast({
        title: t("common.success"),
        description: "Desktop notifications enabled successfully.",
      });
    } else {
      toast({
        title: t("common.warning"),
        description: "Desktop notifications permission was denied.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
          <Settings className="h-5 w-5" />
          {t("notifications.settings")}
        </CardTitle>
        <CardDescription>
          Configure when and how you receive notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* General Settings */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">General Settings</h4>
          
          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="enabled">Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Turn on/off all notifications
              </p>
            </div>
            <Switch
              id="enabled"
              checked={preferences.enabled}
              onCheckedChange={(enabled) => updatePreferences({ enabled })}
            />
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="sound">Sound Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Play sound when receiving notifications
              </p>
            </div>
            <Switch
              id="sound"
              checked={preferences.sound}
              onCheckedChange={(sound) => updatePreferences({ sound })}
              disabled={!preferences.enabled}
            />
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="desktop">Desktop Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Show desktop notifications when app is not active
              </p>
            </div>
            <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
              {!hasPermission && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRequestPermission}
                >
                  <Bell className={cn("h-3 w-3", isRTL ? "ml-1" : "mr-1")} />
                  Enable
                </Button>
              )}
              <Switch
                id="desktop"
                checked={preferences.desktop && hasPermission}
                onCheckedChange={(desktop) => updatePreferences({ desktop })}
                disabled={!preferences.enabled || !hasPermission}
              />
            </div>
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="email">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive important notifications via email
              </p>
            </div>
            <Switch
              id="email"
              checked={preferences.email}
              onCheckedChange={(email) => updatePreferences({ email })}
              disabled={!preferences.enabled}
            />
          </div>
        </div>

        {/* Category Settings */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">Notification Categories</h4>
          
          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="budget">Budget Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Notifications about budget warnings and limits
              </p>
            </div>
            <Switch
              id="budget"
              checked={preferences.categories.budget}
              onCheckedChange={(budget) => 
                updatePreferences({ 
                  categories: { ...preferences.categories, budget } 
                })
              }
              disabled={!preferences.enabled}
            />
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="campaigns">Campaign Updates</Label>
              <p className="text-sm text-muted-foreground">
                Notifications about campaign status changes
              </p>
            </div>
            <Switch
              id="campaigns"
              checked={preferences.categories.campaigns}
              onCheckedChange={(campaigns) => 
                updatePreferences({ 
                  categories: { ...preferences.categories, campaigns } 
                })
              }
              disabled={!preferences.enabled}
            />
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="system">System Notifications</Label>
              <p className="text-sm text-muted-foreground">
                System updates and maintenance notifications
              </p>
            </div>
            <Switch
              id="system"
              checked={preferences.categories.system}
              onCheckedChange={(system) => 
                updatePreferences({ 
                  categories: { ...preferences.categories, system } 
                })
              }
              disabled={!preferences.enabled}
            />
          </div>

          <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
            <div className="space-y-0.5">
              <Label htmlFor="team">Team Activities</Label>
              <p className="text-sm text-muted-foreground">
                Notifications about team member activities
              </p>
            </div>
            <Switch
              id="team"
              checked={preferences.categories.team}
              onCheckedChange={(team) => 
                updatePreferences({ 
                  categories: { ...preferences.categories, team } 
                })
              }
              disabled={!preferences.enabled}
            />
          </div>
        </div>

        {/* Permission Status */}
        {!hasPermission && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className={cn("flex items-start gap-3", isRTL && "flex-row-reverse")}>
              <Bell className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h5 className="font-medium text-yellow-900">Desktop Notifications Disabled</h5>
                <p className="text-sm text-yellow-700 mt-1">
                  To receive desktop notifications, please enable them in your browser settings.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={handleRequestPermission}
                >
                  Enable Desktop Notifications
                </Button>
              </div>
            </div>
          </div>
        )}

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
          {isLoading ? t("common.loading") : t("common.save")}
        </Button>
      </CardContent>
    </Card>
  );
}

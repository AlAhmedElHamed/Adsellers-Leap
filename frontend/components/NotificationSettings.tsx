import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Settings, Save } from "lucide-react";

export default function NotificationSettings() {
  const [budgetWarning, setBudgetWarning] = useState("");
  const [budgetCritical, setBudgetCritical] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["notification-settings"],
    queryFn: () => backend.notifications.getSettings({}),
    onSuccess: (data) => {
      setBudgetWarning(data.budgetWarningPercentage.toString());
      setBudgetCritical(data.budgetCriticalPercentage.toString());
      setEmailNotifications(data.emailNotifications);
      setInAppNotifications(data.inAppNotifications);
    },
  });

  const updateMutation = useMutation({
    mutationFn: backend.notifications.updateSettings,
    onSuccess: () => {
      toast({
        title: "Settings updated",
        description: "Your notification preferences have been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ["notification-settings"] });
    },
    onError: (error) => {
      console.error("Failed to update settings:", error);
      toast({
        title: "Error",
        description: "Failed to update notification settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const warningNum = parseInt(budgetWarning);
    const criticalNum = parseInt(budgetCritical);
    
    if (isNaN(warningNum) || warningNum < 1 || warningNum > 100) {
      toast({
        title: "Invalid warning percentage",
        description: "Warning percentage must be between 1 and 100.",
        variant: "destructive",
      });
      return;
    }
    
    if (isNaN(criticalNum) || criticalNum < 1 || criticalNum > 100) {
      toast({
        title: "Invalid critical percentage",
        description: "Critical percentage must be between 1 and 100.",
        variant: "destructive",
      });
      return;
    }
    
    if (warningNum >= criticalNum) {
      toast({
        title: "Invalid percentages",
        description: "Warning percentage must be less than critical percentage.",
        variant: "destructive",
      });
      return;
    }
    
    updateMutation.mutate({
      budgetWarningPercentage: warningNum,
      budgetCriticalPercentage: criticalNum,
      emailNotifications,
      inAppNotifications,
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Notification Settings
        </CardTitle>
        <CardDescription>
          Configure when and how you receive budget alerts for your campaigns
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="budgetWarning">Budget Warning Threshold (%)</Label>
              <Input
                id="budgetWarning"
                type="number"
                min="1"
                max="100"
                value={budgetWarning}
                onChange={(e) => setBudgetWarning(e.target.value)}
                placeholder="80"
                required
              />
              <p className="text-sm text-muted-foreground">
                Get warned when campaigns reach this percentage of their budget
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budgetCritical">Budget Critical Threshold (%)</Label>
              <Input
                id="budgetCritical"
                type="number"
                min="1"
                max="100"
                value={budgetCritical}
                onChange={(e) => setBudgetCritical(e.target.value)}
                placeholder="95"
                required
              />
              <p className="text-sm text-muted-foreground">
                Get critical alerts when campaigns reach this percentage of their budget
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="emailNotifications">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive budget alerts via email
                </p>
              </div>
              <Switch
                id="emailNotifications"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="inAppNotifications">In-App Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show budget alerts in the application
                </p>
              </div>
              <Switch
                id="inAppNotifications"
                checked={inAppNotifications}
                onCheckedChange={setInAppNotifications}
              />
            </div>
          </div>

          <Button type="submit" disabled={updateMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

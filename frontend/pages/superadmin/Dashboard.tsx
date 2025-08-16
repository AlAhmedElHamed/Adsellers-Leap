import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Settings, 
  Users, 
  DollarSign, 
  Activity, 
  Shield, 
  CheckCircle
} from "lucide-react";
import { formatCurrency, formatNumber } from "../../utils/format";
import SystemHealthMonitor from "../../components/system/SystemHealthMonitor";

export default function SuperAdminDashboard() {
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["superadmin-dashboard-analytics"],
    queryFn: () => backend.analytics.getDashboard(),
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["superadmin-dashboard-users"],
    queryFn: () => backend.teams.listUsers({}),
  });

  const { data: teamsData, isLoading: teamsLoading } = useQuery({
    queryKey: ["superadmin-dashboard-teams"],
    queryFn: () => backend.teams.listTeams({}),
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ["system-health"],
    queryFn: () => backend.system.getSystemHealth(),
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["platform-activity"],
    queryFn: () => backend.teams.listActivityLogs({ limit: 5 }),
  });

  const isLoading = dashboardLoading || usersLoading || teamsLoading || healthLoading || activityLoading;

  const platformStats = {
    totalUsers: usersData?.total || 0,
    totalTeams: teamsData?.total || 0,
    totalCampaigns: dashboardData?.metrics.totalCampaigns || 0,
    totalSpend: dashboardData?.metrics.totalSpent || 0,
    activeUsers: usersData?.users.filter(u => u.status === 'active').length || 0,
    monthlyRevenue: 45000, // Mock for now, needs billing service data
    systemHealth: systemHealth?.status || "unknown",
    apiCalls: 125000 // Mock
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Administration</h1>
        <p className="text-muted-foreground">
          Manage platform settings, billing, and system configuration
        </p>
      </div>

      {/* Key Platform Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(platformStats.totalUsers)}</div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(platformStats.activeUsers)} active this month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(platformStats.totalTeams)}</div>
            <p className="text-xs text-muted-foreground">
              Across all plans
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(platformStats.monthlyRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-lg font-bold capitalize">
                {platformStats.systemHealth.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Platform Settings</TabsTrigger>
          <TabsTrigger value="billing">Billing & Plans</TabsTrigger>
          <TabsTrigger value="integrations">API Integrations</TabsTrigger>
          <TabsTrigger value="activity">System Activity</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Recent Platform Activity</CardTitle>
                <CardDescription>
                  System-wide events and user actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activityLoading ? (
                  <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentActivity?.logs.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{activity.action}</p>
                            <p className="text-sm text-muted-foreground">User: {activity.userId}</p>
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <SystemHealthMonitor />
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>System Configuration</CardTitle>
                <CardDescription>
                  Core platform settings and controls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Maintenance Mode</p>
                    <p className="text-sm text-muted-foreground">
                      Temporarily disable platform access
                    </p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">New Registrations</p>
                    <p className="text-sm text-muted-foreground">
                      Allow new team registrations
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto-scaling</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically scale resources
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Rate Limits</CardTitle>
                <CardDescription>
                  API and system rate limiting configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Requests per minute</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">1000</span>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Requests per hour</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">50000</span>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Max teams per user</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">5</span>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
                <CardDescription>
                  Monthly recurring revenue and growth
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MRR:</span>
                  <span className="font-bold">{formatCurrency(45000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ARR:</span>
                  <span className="font-bold">{formatCurrency(540000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Growth Rate:</span>
                  <span className="font-bold text-green-600">+12%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Churn Rate:</span>
                  <span className="font-bold text-red-600">2.1%</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Plan Distribution</CardTitle>
                <CardDescription>
                  Teams by subscription plan
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Starter</span>
                    <Badge variant="outline">45 teams</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Professional</span>
                    <Badge variant="outline">32 teams</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Enterprise</span>
                    <Badge variant="outline">12 teams</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Third-Party Integrations</CardTitle>
                <CardDescription>
                  Manage API connections to advertising platforms
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "Facebook Ads", status: "connected", health: "healthy" },
                  { name: "Google Ads", status: "connected", health: "healthy" },
                  { name: "TikTok Ads", status: "connected", health: "warning" },
                  { name: "Snapchat Ads", status: "disconnected", health: "error" },
                  { name: "LinkedIn Ads", status: "connected", health: "healthy" },
                ].map((integration) => (
                  <div key={integration.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        integration.health === "healthy" ? "bg-green-500" :
                        integration.health === "warning" ? "bg-yellow-500" : "bg-red-500"
                      }`} />
                      <span className="font-medium">{integration.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={integration.status === "connected" ? "default" : "secondary"}>
                        {integration.status}
                      </Badge>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>API Configuration</CardTitle>
                <CardDescription>
                  Global API settings and monitoring
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">API Version</p>
                  <Badge>v2.1.0</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Rate Limit Status</p>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Normal</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Error Rate</p>
                  <span className="text-sm text-muted-foreground">0.02%</span>
                </div>
                <Button className="w-full bg-[#025964] text-white hover:bg-[#025964]/90">View API Logs</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="bg-white rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle>Recent Platform Activity</CardTitle>
              <CardDescription>
                System-wide events and user actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivity?.logs.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{activity.action}</p>
                          <p className="text-sm text-muted-foreground">User: {activity.userId}</p>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="health" className="space-y-6">
          <SystemHealthMonitor />
        </TabsContent>
      </Tabs>
    </div>
  );
}

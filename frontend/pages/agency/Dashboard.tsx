import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Building, 
  Target, 
  DollarSign,
  TrendingUp,
  Plus,
  Settings,
  CreditCard,
  BarChart3,
  Briefcase
} from "lucide-react";
import { formatCurrency, formatNumber } from "../../utils/format";
import TeamManagement from "../../components/TeamManagement";
import ProjectList from "../../components/projects/ProjectList";

interface AgencyDashboardProps {
  currentUserId: string;
}

export default function AgencyDashboard({ currentUserId }: AgencyDashboardProps) {
  const { data: agencyStats, isLoading: statsLoading } = useQuery({
    queryKey: ["agency-stats"],
    queryFn: () => ({
      totalTeamMembers: 12,
      totalClients: 8,
      activeCampaigns: 23,
      totalSpend: 45000,
      monthlySpend: 12000,
      planType: "professional",
      planLimits: {
        maxTeamMembers: 25,
        maxClients: 15,
        maxCampaigns: 50,
        aiCreditsUsed: 150,
        aiCreditsLimit: 500
      }
    }),
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["agency-dashboard"],
    queryFn: () => backend.analytics.getDashboard(),
  });

  const { data: recentCampaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ["agency-recent-campaigns"],
    queryFn: () => backend.campaigns.list({ limit: 5 }),
  });

  const { data: teamMembers, isLoading: teamLoading } = useQuery({
    queryKey: ["agency-team-members"],
    queryFn: () => [
      { id: 1, name: "John Smith", role: "media_buyer", status: "active", campaigns: 8 },
      { id: 2, name: "Sarah Johnson", role: "media_buyer", status: "active", campaigns: 6 },
      { id: 3, name: "Mike Wilson", role: "support", status: "active", campaigns: 0 },
    ],
  });

  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["agency-clients"],
    queryFn: () => [
      { id: 1, name: "TechCorp Inc", campaigns: 5, spend: 8000, status: "active" },
      { id: 2, name: "Fashion Brand", campaigns: 3, spend: 5500, status: "active" },
      { id: 3, name: "Local Restaurant", campaigns: 2, spend: 2000, status: "paused" },
    ],
  });

  if (statsLoading || dashboardLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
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

  const metrics = dashboardData?.metrics;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agency Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your team, clients, and campaign performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="capitalize">
            {agencyStats?.planType} Plan
          </Badge>
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
        </div>
      </div>

      {/* Key Agency Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agencyStats?.totalTeamMembers || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {agencyStats?.planLimits.maxTeamMembers} limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agencyStats?.totalClients || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {agencyStats?.planLimits.maxClients} limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeCampaigns || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {agencyStats?.planLimits.maxCampaigns} limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(agencyStats?.monthlySpend || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total: {formatCurrency(metrics?.totalSpent || 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Credits</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agencyStats?.planLimits.aiCreditsUsed || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {agencyStats?.planLimits.aiCreditsLimit} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. CTR</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((metrics?.averageCtr || 0) * 100).toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Across all campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(metrics?.totalConversions || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Plan Status</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold capitalize">{agencyStats?.planType}</div>
            <p className="text-xs text-muted-foreground">
              Active subscription
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="team">Team Management</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="billing">Billing & Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Campaigns</CardTitle>
                  <Button variant="outline" size="sm">
                    <Plus className="mr-1 h-3 w-3" />
                    New Campaign
                  </Button>
                </div>
                <CardDescription>
                  Latest campaign activity and performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {campaignsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentCampaigns?.campaigns.slice(0, 5).map((campaign) => (
                      <div key={campaign.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{campaign.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className="capitalize">{campaign.platform}</Badge>
                            <span>{formatCurrency(campaign.spent)} spent</span>
                          </div>
                        </div>
                        <Badge className={campaign.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {campaign.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
                <CardDescription>
                  Team member activity and campaign assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {teamLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {teamMembers?.map((member) => (
                      <div key={member.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{member.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className="capitalize">{member.role.replace("_", " ")}</Badge>
                            <span>{member.campaigns} campaigns</span>
                          </div>
                        </div>
                        <Badge className={member.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {member.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Client Overview</CardTitle>
              <CardDescription>
                Client performance and campaign distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              {clientsLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {clients?.map((client) => (
                    <div key={client.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{client.name}</h4>
                        <Badge className={client.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                          {client.status}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>{client.campaigns} campaigns</p>
                        <p>{formatCurrency(client.spend)} spent</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <ProjectList teamId="demo-team-id" />
        </TabsContent>

        <TabsContent value="team" className="space-y-6">
          <TeamManagement currentUserId={currentUserId} />
        </TabsContent>

        <TabsContent value="clients" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Client Management</CardTitle>
                  <CardDescription>
                    Manage your clients and their campaign assignments
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Client
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {clients?.map((client) => (
                  <div key={client.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{client.name}</h4>
                      <Badge className={client.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                        {client.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Campaigns</p>
                        <p className="font-medium">{client.campaigns}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total Spend</p>
                        <p className="font-medium">{formatCurrency(client.spend)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        View Campaigns
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit Client
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Current Plan</CardTitle>
                <CardDescription>
                  Your subscription details and usage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan Type:</span>
                  <span className="font-bold capitalize">{agencyStats?.planType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Team Members:</span>
                  <span className="font-medium">
                    {agencyStats?.totalTeamMembers} / {agencyStats?.planLimits.maxTeamMembers}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Clients:</span>
                  <span className="font-medium">
                    {agencyStats?.totalClients} / {agencyStats?.planLimits.maxClients}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Credits:</span>
                  <span className="font-medium">
                    {agencyStats?.planLimits.aiCreditsUsed} / {agencyStats?.planLimits.aiCreditsLimit}
                  </span>
                </div>
                <Button className="w-full">
                  Upgrade Plan
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
                <CardDescription>
                  Payment method and billing history
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Next Billing:</span>
                  <span className="font-medium">Dec 15, 2024</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-bold">$99/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Method:</span>
                  <span className="font-medium">•••• 4242</span>
                </div>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full">
                    Update Payment Method
                  </Button>
                  <Button variant="outline" className="w-full">
                    View Billing History
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

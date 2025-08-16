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
  Settings
} from "lucide-react";
import { formatCurrency, formatNumber } from "../../utils/format";
import TeamManagement from "../../components/TeamManagement";
import ProjectList from "../../components/projects/ProjectList";
import { useAuth } from "../../hooks/useAuth";

interface AgencyDashboardProps {
  currentUserId: string;
}

export default function AgencyDashboard({ currentUserId }: AgencyDashboardProps) {
  const { user } = useAuth();
  const teamId = user?.teamId;

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["agency-dashboard", teamId],
    queryFn: () => backend.analytics.getDashboard({ teamId: teamId! }),
    enabled: !!teamId,
  });

  const { data: teamData, isLoading: teamLoading } = useQuery({
    queryKey: ["team-details", teamId],
    queryFn: () => backend.teams.getTeam({ id: teamId! }),
    enabled: !!teamId,
  });

  const { data: teamMembers, isLoading: teamMembersLoading } = useQuery({
    queryKey: ["team-members", teamId],
    queryFn: () => backend.teams.listTeamMembers({ teamId: teamId! }),
    enabled: !!teamId,
  });

  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients", teamId],
    queryFn: () => backend.teams.listClients({ teamId: teamId! }),
    enabled: !!teamId,
  });

  if (dashboardLoading || teamLoading) {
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

  const metrics = dashboardData?.metrics;
  const recentCampaigns = dashboardData?.recentActivity || [];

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
            {teamData?.planType} Plan
          </Badge>
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
        </div>
      </div>

      {/* Key Agency Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-[#025964] text-white rounded-xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">Total Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {formatCurrency(metrics?.totalSpent || 0)}
            </div>
            <p className="text-sm text-green-300 flex items-center">
              <TrendingUp className="mr-1 h-4 w-4" />
              Across all clients
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamData?.memberCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {teamData?.planLimits.maxTeamMembers} limit
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {teamData?.planLimits.maxClients} limit
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeCampaigns || 0}</div>
            <p className="text-xs text-muted-foreground">
              of {teamData?.planLimits.maxCampaigns} limit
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
            <Card className="bg-white rounded-xl shadow-sm">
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
                    {recentCampaigns.slice(0, 5).map((campaign) => (
                      <div key={campaign.campaignId} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{campaign.campaignName}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className="capitalize">{campaign.platform}</Badge>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {campaign.action}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
                <CardDescription>
                  Team member activity and campaign assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {teamMembersLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {teamMembers?.members.slice(0, 5).map((member) => (
                      <div key={member.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{member.userName}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className="capitalize">{member.role.replace("_", " ")}</Badge>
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

          <Card className="bg-white rounded-xl shadow-sm">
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
                  {clients?.clients.slice(0, 3).map((client) => (
                    <div key={client.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{client.name}</h4>
                        <Badge className={client.isActive ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                          {client.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>{client.assignedUserIds.length} users assigned</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <ProjectList teamId={teamId!} />
        </TabsContent>

        <TabsContent value="team" className="space-y-6">
          <TeamManagement currentUserId={currentUserId} />
        </TabsContent>

        <TabsContent value="clients" className="space-y-6">
          <Card className="bg-white rounded-xl shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Client Management</CardTitle>
                  <CardDescription>
                    Manage your clients and their campaign assignments
                  </CardDescription>
                </div>
                <Button className="bg-[#025964] text-white hover:bg-[#025964]/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Client
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {clients?.clients.map((client) => (
                  <div key={client.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{client.name}</h4>
                      <Badge className={client.isActive ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                        {client.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Users</p>
                        <p className="font-medium">{client.assignedUserIds.length}</p>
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
            <Card className="bg-white rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Current Plan</CardTitle>
                <CardDescription>
                  Your subscription details and usage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan Type:</span>
                  <span className="font-bold capitalize">{teamData?.planType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Team Members:</span>
                  <span className="font-medium">
                    {teamData?.memberCount} / {teamData?.planLimits.maxTeamMembers}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Clients:</span>
                  <span className="font-medium">
                    {clients?.total} / {teamData?.planLimits.maxClients}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Credits:</span>
                  <span className="font-medium">
                    {teamData?.planLimits.aiCreditsPerMonth}
                  </span>
                </div>
                <Button className="w-full bg-[#025964] text-white hover:bg-[#025964]/90">
                  Upgrade Plan
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl shadow-sm">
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

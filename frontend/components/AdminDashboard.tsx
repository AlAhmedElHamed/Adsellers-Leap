import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Building, 
  Target, 
  MessageSquare, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  Filter,
  Edit,
  Pause,
  Play
} from "lucide-react";
import { formatCurrency, formatNumber } from "../utils/format";
import { useState } from "react";

export default function AdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAgency, setSelectedAgency] = useState<string | null>(null);

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => ({
      totalAgencies: 89,
      totalCampaigns: 456,
      activeCampaigns: 342,
      totalSpend: 125000,
      openTickets: 12,
      resolvedTickets: 145,
      avgResponseTime: "2.3 hours"
    }),
  });

  const { data: agencies, isLoading: agenciesLoading } = useQuery({
    queryKey: ["admin-agencies"],
    queryFn: () => [
      { id: 1, name: "Digital Marketing Pro", campaigns: 23, spend: 15000, status: "active", plan: "enterprise" },
      { id: 2, name: "Growth Agency", campaigns: 18, spend: 12000, status: "active", plan: "professional" },
      { id: 3, name: "Ad Masters", campaigns: 31, spend: 22000, status: "active", plan: "enterprise" },
      { id: 4, name: "Creative Ads Co", campaigns: 12, spend: 8000, status: "paused", plan: "professional" },
    ],
  });

  const { data: supportTickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["admin-support-tickets"],
    queryFn: () => [
      { id: 1, subject: "Campaign not delivering", agency: "Digital Marketing Pro", priority: "high", status: "open", created: new Date() },
      { id: 2, subject: "Billing question", agency: "Growth Agency", priority: "medium", status: "in_progress", created: new Date() },
      { id: 3, subject: "API integration help", agency: "Ad Masters", priority: "low", status: "open", created: new Date() },
    ],
  });

  const { data: recentCampaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ["admin-recent-campaigns"],
    queryFn: () => [
      { id: 1, name: "Summer Sale Campaign", agency: "Digital Marketing Pro", platform: "facebook", status: "active", spend: 2500 },
      { id: 2, name: "Brand Awareness", agency: "Growth Agency", platform: "google", status: "active", spend: 1800 },
      { id: 3, name: "Product Launch", agency: "Ad Masters", platform: "tiktok", status: "paused", spend: 3200 },
    ],
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "paused": return "bg-yellow-100 text-yellow-800";
      case "open": return "bg-red-100 text-red-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "resolved": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (statsLoading) {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage agencies, campaigns, and provide platform support
        </p>
      </div>

      {/* Key Admin Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agencies</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(adminStats?.totalAgencies || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Across all plans
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(adminStats?.totalCampaigns || 0)}</div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(adminStats?.activeCampaigns || 0)} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Spend</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(adminStats?.totalSpend || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Support Tickets</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{adminStats?.openTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              {adminStats?.resolvedTickets || 0} resolved this month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="agencies" className="space-y-6">
        <TabsList>
          <TabsTrigger value="agencies">Agencies</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="agencies" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Agency Management</CardTitle>
                  <CardDescription>
                    Monitor and manage all agencies on the platform
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search agencies..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {agenciesLoading ? (
                <div className="space-y-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {agencies?.map((agency) => (
                    <div key={agency.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <h4 className="font-medium">{agency.name}</h4>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{agency.campaigns} campaigns</span>
                            <span>{formatCurrency(agency.spend)} spend</span>
                            <Badge variant="outline" className="capitalize">{agency.plan}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(agency.status)}>
                          {agency.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Edit className="mr-1 h-3 w-3" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Overview</CardTitle>
              <CardDescription>
                Monitor all campaigns across agencies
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
                <div className="space-y-4">
                  {recentCampaigns?.map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{campaign.name}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{campaign.agency}</span>
                          <Badge variant="outline" className="capitalize">{campaign.platform}</Badge>
                          <span>{formatCurrency(campaign.spend)} spent</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          {campaign.status === "active" ? (
                            <>
                              <Pause className="mr-1 h-3 w-3" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="mr-1 h-3 w-3" />
                              Resume
                            </>
                          )}
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="mr-1 h-3 w-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="support" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Support Metrics</CardTitle>
                <CardDescription>
                  Support team performance overview
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Open Tickets:</span>
                  <span className="font-bold">{adminStats?.openTickets || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Resolved This Month:</span>
                  <span className="font-bold">{adminStats?.resolvedTickets || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg Response Time:</span>
                  <span className="font-bold">{adminStats?.avgResponseTime || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Customer Satisfaction:</span>
                  <span className="font-bold text-green-600">94%</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Support Tickets</CardTitle>
                <CardDescription>
                  Latest support requests from agencies
                </CardDescription>
              </CardHeader>
              <CardContent>
                {ticketsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {supportTickets?.map((ticket) => (
                      <div key={ticket.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">{ticket.subject}</h5>
                          <div className="flex items-center gap-1">
                            <Badge className={getPriorityColor(ticket.priority)} size="sm">
                              {ticket.priority}
                            </Badge>
                            <Badge className={getStatusColor(ticket.status)} size="sm">
                              {ticket.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">{ticket.agency}</p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.created.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Live Chat</CardTitle>
              <CardDescription>
                Active support conversations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No active chat sessions</p>
                <Button className="mt-4">
                  Start Live Chat Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
                <CardDescription>
                  Overall platform metrics and trends
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Revenue:</span>
                  <span className="font-bold">{formatCurrency(540000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Growth Rate:</span>
                  <span className="font-bold text-green-600">+15%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Agencies:</span>
                  <span className="font-bold">85</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Churn Rate:</span>
                  <span className="font-bold text-red-600">2.1%</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Agencies</CardTitle>
                <CardDescription>
                  Agencies with highest spend and performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {agencies?.slice(0, 3).map((agency, index) => (
                    <div key={agency.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">#{index + 1}</span>
                        <span className="text-sm">{agency.name}</span>
                      </div>
                      <span className="text-sm font-medium">{formatCurrency(agency.spend)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

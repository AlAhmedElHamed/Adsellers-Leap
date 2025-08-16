import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Target, 
  DollarSign,
  TrendingUp,
  Plus,
  Brain,
  MessageSquare,
  Play,
  Pause,
  Edit,
  BarChart3,
  Zap
} from "lucide-react";
import { formatCurrency, formatNumber } from "../../utils/format";
import CreateCampaignDialog from "../../components/CreateCampaignDialog";
import OptimizationRecommendations from "../../components/OptimizationRecommendations";

export default function MediaBuyerDashboard() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["media-buyer-dashboard"],
    queryFn: () => backend.analytics.getDashboard(),
  });

  const { data: campaignsData, isLoading: campaignsLoading } = useQuery({
    queryKey: ["media-buyer-campaigns"],
    queryFn: () => backend.campaigns.list({ limit: 10 }),
  });

  const { data: aiRecommendations, isLoading: aiLoading } = useQuery({
    queryKey: ["media-buyer-ai-recommendations"],
    queryFn: () => backend.ai.listRecommendations({ status: "pending", limit: 5 }),
  });

  const { data: leadsData, isLoading: leadsLoading } = useQuery({
    queryKey: ["media-buyer-leads"],
    queryFn: () => backend.leads.list({ limit: 5 }),
  });

  if (dashboardLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(6)].map((_, i) => (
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
  const campaigns = campaignsData?.campaigns || [];
  const recommendations = aiRecommendations?.recommendations || [];
  const leads = leadsData?.leads || [];

  const activeCampaigns = campaigns.filter(c => c.status === "active");
  const conversionRate = metrics?.totalClicks && metrics.totalClicks > 0 
    ? (metrics.totalConversions / metrics.totalClicks) * 100 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaign Manager</h1>
          <p className="text-muted-foreground">
            Create, optimize, and manage your advertising campaigns
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <MessageSquare className="mr-2 h-4 w-4" />
            Support
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Campaign
          </Button>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCampaigns.length}</div>
            <p className="text-xs text-muted-foreground">
              of {campaigns.length} total campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics?.totalSpent || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {conversionRate.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(metrics?.totalConversions || 0)} conversions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Recommendations</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recommendations.length}</div>
            <p className="text-xs text-muted-foreground">
              Pending optimizations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. CTR</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((metrics?.averageCtr || 0) * 100).toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(metrics?.totalClicks || 0)} total clicks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. CPC</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics?.averageCpc || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Cost per click
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList>
          <TabsTrigger value="campaigns">My Campaigns</TabsTrigger>
          <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Campaign Management</CardTitle>
                  <CardDescription>
                    Create, edit, and monitor your advertising campaigns
                  </CardDescription>
                </div>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Campaign
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {campaignsLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : campaigns.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No campaigns created yet</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setShowCreateDialog(true)}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Campaign
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <Link to={`/media_buyer/campaigns/${campaign.id}`}>
                            <h4 className="font-medium hover:text-blue-600 cursor-pointer">
                              {campaign.name}
                            </h4>
                          </Link>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <Badge variant="outline" className="capitalize">{campaign.platform}</Badge>
                            <span>{formatCurrency(campaign.spent)} / {formatCurrency(campaign.budget)}</span>
                            <span>Started {new Date(campaign.startDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={campaign.status === "active" ? "bg-green-100 text-green-800" : 
                                        campaign.status === "paused" ? "bg-yellow-100 text-yellow-800" : 
                                        "bg-gray-100 text-gray-800"}>
                          {campaign.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Edit className="mr-1 h-3 w-3" />
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          {campaign.status === "active" ? (
                            <>
                              <Pause className="mr-1 h-3 w-3" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="mr-1 h-3 w-3" />
                              Start
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-tools" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Campaign Creator
                </CardTitle>
                <CardDescription>
                  Use AI to generate optimized campaigns based on your goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Let our AI analyze your target audience, budget, and objectives to create 
                  high-performing campaigns automatically.
                </p>
                <Button className="w-full">
                  <Zap className="mr-2 h-4 w-4" />
                  Create AI Campaign
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Campaign Optimizer
                </CardTitle>
                <CardDescription>
                  Get AI-powered recommendations to improve existing campaigns
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Analyze campaign performance and receive specific suggestions for 
                  budget allocation, audience targeting, and creative optimization.
                </p>
                <Button variant="outline" className="w-full">
                  <Brain className="mr-2 h-4 w-4" />
                  Analyze Campaigns
                </Button>
              </CardContent>
            </Card>
          </div>

          <OptimizationRecommendations />
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>
                    Latest leads generated from your campaigns
                  </CardDescription>
                </div>
                <Link to="/media_buyer/leads">
                  <Button variant="outline">View All Leads</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {leadsLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : leads.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No leads captured yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Leads will appear here as your campaigns generate interest
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{lead.email}</span>
                          <Badge variant="outline" className="capitalize">{lead.source}</Badge>
                          {lead.qualityScore > 0 && (
                            <Badge className={lead.qualityScore >= 80 ? "bg-green-100 text-green-800" : 
                                            lead.qualityScore >= 60 ? "bg-yellow-100 text-yellow-800" : 
                                            "bg-red-100 text-red-800"}>
                              {lead.qualityScore}% quality
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Badge className={lead.status === "new" ? "bg-blue-100 text-blue-800" :
                                      lead.status === "contacted" ? "bg-yellow-100 text-yellow-800" :
                                      lead.status === "qualified" ? "bg-purple-100 text-purple-800" :
                                      lead.status === "converted" ? "bg-green-100 text-green-800" :
                                      "bg-red-100 text-red-800"}>
                        {lead.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>
                  Overall campaign performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Impressions:</span>
                  <span className="font-bold">{formatNumber(metrics?.totalImpressions || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Clicks:</span>
                  <span className="font-bold">{formatNumber(metrics?.totalClicks || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Conversions:</span>
                  <span className="font-bold">{formatNumber(metrics?.totalConversions || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Average CTR:</span>
                  <span className="font-bold">{((metrics?.averageCtr || 0) * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Average CPC:</span>
                  <span className="font-bold">{formatCurrency(metrics?.averageCpc || 0)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Common campaign management tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Brain className="mr-2 h-4 w-4" />
                  Run AI Analysis
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Detailed Analytics
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contact Support
                </Button>
                <Link to="/media_buyer/campaigns" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Target className="mr-2 h-4 w-4" />
                    Manage All Campaigns
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <CreateCampaignDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => {
          setShowCreateDialog(false);
          // Refetch campaigns data
        }}
      />
    </div>
  );
}

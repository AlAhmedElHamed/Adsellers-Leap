import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Eye, 
  MousePointer, 
  Users,
  Target,
  Brain,
  Activity,
  Settings
} from "lucide-react";
import { formatCurrency, formatNumber } from "../utils/format";
import OptimizationRecommendations from "../components/OptimizationRecommendations";
import RealTimeDashboard from "../components/RealTimeDashboard";
import AutomationRules from "../components/AutomationRules";

export default function Analytics() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["analytics-dashboard"],
    queryFn: () => backend.analytics.getDashboard(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mb-1" />
                <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const metrics = dashboardData?.metrics;
  const platformBreakdown = dashboardData?.platformBreakdown || [];

  const conversionRate = metrics?.totalClicks && metrics.totalClicks > 0 
    ? (metrics.totalConversions / metrics.totalClicks) * 100 
    : 0;

  const budgetUtilization = metrics?.totalSpent && metrics.totalSpent > 0 
    ? (metrics.totalSpent / (metrics.totalSpent + 1000)) * 100 // Assuming some budget baseline
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Comprehensive insights into your advertising performance
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="realtime">Real-Time</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Performance Indicators */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.totalCampaigns || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.activeCampaigns || 0} currently active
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
                  Across all platforms
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Impressions</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(metrics?.totalImpressions || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total ad views
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Clicks</CardTitle>
                <MousePointer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(metrics?.totalClicks || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total ad clicks
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(metrics?.totalConversions || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total conversions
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
                  Click-through rate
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
                  Clicks to conversions
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Platform Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
                <CardDescription>
                  Spending and campaign distribution by platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {platformBreakdown.map((platform) => {
                    const percentage = platformBreakdown.length > 0 
                      ? (platform.spent / platformBreakdown.reduce((sum, p) => sum + p.spent, 0)) * 100 
                      : 0;
                    
                    return (
                      <div key={platform.platform} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="capitalize">
                              {platform.platform}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {platform.campaigns} campaigns
                            </span>
                          </div>
                          <div className="text-sm font-medium">
                            {formatCurrency(platform.spent)}
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {percentage.toFixed(1)}% of total spend
                        </div>
                      </div>
                    );
                  })}
                  {platformBreakdown.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No platform data available
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Performance Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
                <CardDescription>
                  Key insights and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics?.averageCtr && metrics.averageCtr > 0.02 && (
                    <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-900">
                          Strong CTR Performance
                        </p>
                        <p className="text-xs text-green-700">
                          Your average CTR of {((metrics.averageCtr || 0) * 100).toFixed(2)}% is above industry average
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {metrics?.averageCtr && metrics.averageCtr < 0.01 && (
                    <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <TrendingDown className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-900">
                          CTR Needs Improvement
                        </p>
                        <p className="text-xs text-yellow-700">
                          Consider optimizing ad creative and targeting
                        </p>
                      </div>
                    </div>
                  )}

                  {conversionRate > 5 && (
                    <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-900">
                          Excellent Conversion Rate
                        </p>
                        <p className="text-xs text-green-700">
                          {conversionRate.toFixed(1)}% conversion rate is performing well
                        </p>
                      </div>
                    </div>
                  )}

                  {conversionRate < 2 && metrics?.totalClicks && metrics.totalClicks > 100 && (
                    <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                      <TrendingDown className="h-5 w-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-900">
                          Low Conversion Rate
                        </p>
                        <p className="text-xs text-red-700">
                          Review landing pages and conversion funnel
                        </p>
                      </div>
                    </div>
                  )}

                  {(!metrics || (metrics.totalCampaigns === 0)) && (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">
                        Create campaigns to see performance insights
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-6">
          <RealTimeDashboard />
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Brain className="h-6 w-6" />
            <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
          </div>
          
          <OptimizationRecommendations />
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                How AI Analysis Works
              </CardTitle>
              <CardDescription>
                Understanding our AI-powered optimization system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-medium">Performance Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Our AI analyzes your campaign metrics against industry benchmarks and identifies performance patterns to calculate an overall performance score.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Smart Recommendations</h4>
                  <p className="text-sm text-muted-foreground">
                    Based on the analysis, AI generates specific, actionable recommendations for budget allocation, audience targeting, creative optimization, and timing adjustments.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Impact Scoring</h4>
                  <p className="text-sm text-muted-foreground">
                    Each recommendation comes with an impact score and confidence level, helping you prioritize which optimizations to implement first.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Continuous Learning</h4>
                  <p className="text-sm text-muted-foreground">
                    The AI system continuously learns from your campaign performance and industry trends to provide increasingly accurate recommendations.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="flex items-center gap-2 mb-6">
            <Settings className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Campaign Automation</h2>
          </div>
          
          <AutomationRules />
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Automation Benefits
              </CardTitle>
              <CardDescription>
                How automated rules help optimize your campaigns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-medium">24/7 Monitoring</h4>
                  <p className="text-sm text-muted-foreground">
                    Automation rules continuously monitor your campaigns and take action even when you're not actively managing them.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Instant Response</h4>
                  <p className="text-sm text-muted-foreground">
                    React to performance changes immediately, preventing budget waste and maximizing opportunities.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Consistent Optimization</h4>
                  <p className="text-sm text-muted-foreground">
                    Apply proven optimization strategies consistently across all campaigns without manual intervention.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Scale Management</h4>
                  <p className="text-sm text-muted-foreground">
                    Manage multiple campaigns efficiently with automated rules that scale with your advertising efforts.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

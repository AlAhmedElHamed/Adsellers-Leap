import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Eye, 
  MousePointer, 
  Users,
  Target,
  Zap,
  RefreshCw,
  Pause,
  Play
} from "lucide-react";
import { formatCurrency, formatNumber, formatPercentage } from "../utils/format";

export default function RealTimeDashboard() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  const { data: realtimeData, isLoading, refetch } = useQuery({
    queryKey: ["realtime-dashboard"],
    queryFn: () => backend.realtime.getRealTimeMetrics(),
    refetchInterval: autoRefresh ? refreshInterval : false,
    refetchIntervalInBackground: true,
  });

  const overview = realtimeData?.overview;
  const campaigns = realtimeData?.campaigns || [];
  const trends = realtimeData?.trends;

  const handleManualRefresh = () => {
    refetch();
  };

  const getPerformanceIndicator = (current: number, benchmark: number, higherIsBetter: boolean = true) => {
    const isGood = higherIsBetter ? current >= benchmark : current <= benchmark;
    return isGood ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getSpendVelocityStatus = (velocity: number, budget: number) => {
    const dailyBudget = budget / 30; // Rough daily budget estimate
    if (velocity > dailyBudget * 1.5) return { color: "text-red-600", label: "High" };
    if (velocity > dailyBudget * 1.2) return { color: "text-yellow-600", label: "Medium" };
    return { color: "text-green-600", label: "Normal" };
  };

  const getBudgetUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return "bg-red-500";
    if (utilization >= 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  if (isLoading && !realtimeData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-Time Dashboard
                {overview && (
                  <Badge variant="outline" className="ml-2">
                    Last updated: {new Date(overview.timestamp).toLocaleTimeString()}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Live campaign metrics with auto-refresh capabilities
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-refresh"
                  checked={autoRefresh}
                  onCheckedChange={setAutoRefresh}
                />
                <Label htmlFor="auto-refresh" className="text-sm">
                  Auto-refresh
                </Label>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleManualRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Overview Metrics */}
      {overview && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.activeCampaigns}</div>
              <p className="text-xs text-muted-foreground">
                of {overview.totalCampaigns} total campaigns
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">24h Spend Velocity</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(overview.spendVelocity)}
              </div>
              <p className="text-xs text-muted-foreground">
                Total: {formatCurrency(overview.totalSpent)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Live CTR</CardTitle>
              <MousePointer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">
                  {formatPercentage(overview.averageCtr)}
                </div>
                {getPerformanceIndicator(overview.averageCtr * 100, 2.0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatNumber(overview.totalClicks)} clicks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">
                  {overview.conversionRate.toFixed(2)}%
                </div>
                {getPerformanceIndicator(overview.conversionRate, 3.0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatNumber(overview.totalConversions)} conversions
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Campaign Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Live Campaign Performance</CardTitle>
          <CardDescription>
            Real-time metrics for active campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <div className="text-center py-8">
              <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No active campaigns to display
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign) => {
                const spendStatus = getSpendVelocityStatus(campaign.spendVelocity, campaign.budget);
                
                return (
                  <div key={campaign.campaignId} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{campaign.campaignName}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="capitalize">
                            {campaign.platform}
                          </Badge>
                          <Badge className={campaign.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {campaign.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Budget Utilization</div>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={campaign.budgetUtilization} 
                            className="w-20 h-2"
                          />
                          <span className="text-sm font-medium">
                            {campaign.budgetUtilization.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Spend Velocity</div>
                        <div className={`font-medium ${spendStatus.color}`}>
                          {formatCurrency(campaign.spendVelocity)}
                        </div>
                        <div className="text-xs text-muted-foreground">{spendStatus.label}</div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">CTR</div>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">
                            {formatPercentage(campaign.ctr)}
                          </span>
                          {getPerformanceIndicator(campaign.ctr * 100, 2.0)}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">CPC</div>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">
                            {formatCurrency(campaign.cpc)}
                          </span>
                          {getPerformanceIndicator(campaign.cpc, 2.0, false)}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Conversion Rate</div>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">
                            {campaign.conversionRate.toFixed(2)}%
                          </span>
                          {getPerformanceIndicator(campaign.conversionRate, 3.0)}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Impressions</div>
                        <div className="font-medium">
                          {formatNumber(campaign.impressions)}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Conversions</div>
                        <div className="font-medium">
                          {formatNumber(campaign.conversions)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        Budget: {formatCurrency(campaign.spent)} / {formatCurrency(campaign.budget)}
                      </span>
                      <span>
                        Last updated: {new Date(campaign.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trends */}
      {trends && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Platform Performance (24h)</CardTitle>
              <CardDescription>
                Spend and performance by platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trends.platformPerformance.map((platform) => (
                  <div key={platform.platform} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="capitalize">
                          {platform.platform}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          CTR: {formatPercentage(platform.ctr)}
                        </span>
                      </div>
                      <div className="text-sm font-medium">
                        {formatCurrency(platform.spend)}
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${Math.min(100, (platform.spend / Math.max(...trends.platformPerformance.map(p => p.spend))) * 100)}%` 
                        }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatNumber(platform.conversions)} conversions
                    </div>
                  </div>
                ))}
                {trends.platformPerformance.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No platform data available for the last 24 hours
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hourly Trends (24h)</CardTitle>
              <CardDescription>
                Spend and conversion patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Hourly Spend</h4>
                  <div className="space-y-1">
                    {trends.hourlySpend.slice(-6).map((hour) => (
                      <div key={hour.hour} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{hour.hour}</span>
                        <span className="font-medium">{formatCurrency(hour.spend)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">Hourly Conversions</h4>
                  <div className="space-y-1">
                    {trends.hourlyConversions.slice(-6).map((hour) => (
                      <div key={hour.hour} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{hour.hour}</span>
                        <span className="font-medium">{formatNumber(hour.conversions)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Play, Pause, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency, formatNumber } from "../utils/format";
import PerformanceAnalysis from "../components/PerformanceAnalysis";
import OptimizationRecommendations from "../components/OptimizationRecommendations";

export default function CampaignDetails() {
  const { id } = useParams<{ id: string }>();
  const campaignId = parseInt(id || "0");

  const { data: campaign, isLoading: campaignLoading } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: () => backend.campaigns.get({ id: campaignId }),
    enabled: !!campaignId,
  });

  const { data: performance, isLoading: performanceLoading } = useQuery({
    queryKey: ["campaign-performance", campaignId],
    queryFn: () => backend.analytics.getCampaignPerformance({ campaignId }),
    enabled: !!campaignId,
  });

  if (campaignLoading || performanceLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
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

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Campaign not found</p>
        <Link to="/campaigns">
          <Button className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "paused": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case "facebook": return "bg-blue-100 text-blue-800";
      case "google": return "bg-red-100 text-red-800";
      case "tiktok": return "bg-black text-white";
      case "snapchat": return "bg-yellow-100 text-yellow-800";
      case "linkedin": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const summary = performance?.summary;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/campaigns">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={getPlatformColor(campaign.platform)}>
                {campaign.platform}
              </Badge>
              <Badge className={getStatusColor(campaign.status)}>
                {campaign.status}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          {campaign.status === "active" ? (
            <Button variant="outline">
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </Button>
          ) : (
            <Button>
              <Play className="mr-2 h-4 w-4" />
              Start
            </Button>
          )}
          <Button variant="outline" className="text-red-600 hover:text-red-700">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Campaign Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Budget:</span>
              <span className="font-medium">{formatCurrency(campaign.budget)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Spent:</span>
              <span className="font-medium">{formatCurrency(campaign.spent)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining:</span>
              <span className="font-medium">{formatCurrency(campaign.budget - campaign.spent)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Start Date:</span>
              <span className="font-medium">{new Date(campaign.startDate).toLocaleDateString()}</span>
            </div>
            {campaign.endDate && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">End Date:</span>
                <span className="font-medium">{new Date(campaign.endDate).toLocaleDateString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created:</span>
              <span className="font-medium">{new Date(campaign.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
            <CardDescription>Overall campaign performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Impressions:</span>
              <span className="font-medium">{formatNumber(summary?.totalImpressions || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Clicks:</span>
              <span className="font-medium">{formatNumber(summary?.totalClicks || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Conversions:</span>
              <span className="font-medium">{formatNumber(summary?.totalConversions || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CTR:</span>
              <span className="font-medium">{((summary?.averageCtr || 0) * 100).toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CPC:</span>
              <span className="font-medium">{formatCurrency(summary?.averageCpc || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CPM:</span>
              <span className="font-medium">{formatCurrency(summary?.averageCpm || 0)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="performance">Performance Data</TabsTrigger>
          <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Metrics */}
          {performance?.metrics && performance.metrics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Daily Performance</CardTitle>
                <CardDescription>Day-by-day performance breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performance.metrics.map((metric) => (
                    <div key={metric.date} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 p-4 border rounded-lg">
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">{new Date(metric.date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Impressions</p>
                        <p className="font-medium">{formatNumber(metric.impressions)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Clicks</p>
                        <p className="font-medium">{formatNumber(metric.clicks)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Conversions</p>
                        <p className="font-medium">{formatNumber(metric.conversions)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Cost</p>
                        <p className="font-medium">{formatCurrency(metric.cost)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">CTR</p>
                        <p className="font-medium">{(metric.ctr * 100).toFixed(2)}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">CPC</p>
                        <p className="font-medium">{formatCurrency(metric.cpc)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <PerformanceAnalysis campaignId={campaignId} />
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <OptimizationRecommendations campaignId={campaignId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

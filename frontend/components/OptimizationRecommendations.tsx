import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import type { OptimizationRecommendation } from "~backend/ai/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { 
  Lightbulb, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Palette, 
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle
} from "lucide-react";

interface OptimizationRecommendationsProps {
  campaignId?: number;
}

export default function OptimizationRecommendations({ campaignId }: OptimizationRecommendationsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recommendationsData, isLoading } = useQuery({
    queryKey: ["ai-recommendations", campaignId],
    queryFn: () => backend.ai.listRecommendations({ 
      campaignId,
      status: "pending"
    }),
  });

  const updateMutation = useMutation({
    mutationFn: backend.ai.updateRecommendation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-recommendations"] });
      toast({
        title: "Recommendation updated",
        description: "The recommendation status has been updated.",
      });
    },
    onError: (error) => {
      console.error("Failed to update recommendation:", error);
      toast({
        title: "Error",
        description: "Failed to update recommendation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const recommendations = recommendationsData?.recommendations || [];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "budget": return <DollarSign className="h-4 w-4" />;
      case "audience": return <Users className="h-4 w-4" />;
      case "creative": return <Palette className="h-4 w-4" />;
      case "bidding": return <TrendingUp className="h-4 w-4" />;
      case "timing": return <Clock className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "budget": return "bg-green-100 text-green-800";
      case "audience": return "bg-blue-100 text-blue-800";
      case "creative": return "bg-purple-100 text-purple-800";
      case "bidding": return "bg-orange-100 text-orange-800";
      case "timing": return "bg-indigo-100 text-indigo-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getImpactColor = (score: number) => {
    if (score >= 80) return "bg-red-100 text-red-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-blue-100 text-blue-800";
  };

  const getImpactLabel = (score: number) => {
    if (score >= 80) return "High Impact";
    if (score >= 60) return "Medium Impact";
    return "Low Impact";
  };

  const handleApply = (recommendationId: number) => {
    updateMutation.mutate({ id: recommendationId, status: "applied" });
  };

  const handleDismiss = (recommendationId: number) => {
    updateMutation.mutate({ id: recommendationId, status: "dismissed" });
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
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg space-y-2">
                <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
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
          <Lightbulb className="h-5 w-5" />
          AI Optimization Recommendations
        </CardTitle>
        <CardDescription>
          AI-powered suggestions to improve your campaign performance
        </CardDescription>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="text-center py-8">
            <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No optimization recommendations available yet.
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Run campaign analysis to get AI-powered suggestions.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((recommendation) => (
              <div key={recommendation.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(recommendation.type)}
                    <h4 className="font-medium">{recommendation.title}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getTypeColor(recommendation.type)}>
                      {recommendation.type}
                    </Badge>
                    <Badge className={getImpactColor(recommendation.impactScore)}>
                      {getImpactLabel(recommendation.impactScore)}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  {recommendation.description}
                </p>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Impact: {recommendation.impactScore}%</span>
                  <span>Confidence: {recommendation.confidenceScore}%</span>
                  <span>Category: {recommendation.category}</span>
                </div>

                {/* Detailed Recommendations */}
                {recommendation.recommendations && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <h5 className="text-sm font-medium mb-2">Specific Recommendations:</h5>
                    <div className="space-y-2 text-sm">
                      {recommendation.type === "budget" && recommendation.recommendations.recommendedBudget && (
                        <div>
                          <p><strong>Current Budget:</strong> ${recommendation.recommendations.currentBudget?.toFixed(2)}</p>
                          <p><strong>Recommended Budget:</strong> ${recommendation.recommendations.recommendedBudget?.toFixed(2)}</p>
                          <p><strong>Expected Impact:</strong> {recommendation.recommendations.expectedImpact}</p>
                        </div>
                      )}
                      
                      {recommendation.type === "creative" && recommendation.recommendations.recommendations && (
                        <div className="space-y-2">
                          {recommendation.recommendations.recommendations.map((rec: any, index: number) => (
                            <div key={index} className="flex items-start gap-2">
                              <Badge variant="outline" className="text-xs">
                                {rec.priority}
                              </Badge>
                              <div>
                                <p><strong>{rec.type}:</strong> {rec.suggestion}</p>
                                <p className="text-xs text-muted-foreground">{rec.reason}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {recommendation.type === "audience" && recommendation.recommendations.recommendedChanges && (
                        <div className="space-y-2">
                          {recommendation.recommendations.recommendedChanges.map((change: any, index: number) => (
                            <div key={index} className="flex items-start gap-2">
                              <Badge variant="outline" className="text-xs">
                                {change.type}
                              </Badge>
                              <div>
                                <p><strong>{change.target}:</strong> {change.value}</p>
                                <p className="text-xs text-muted-foreground">{change.reason}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Created: {new Date(recommendation.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDismiss(recommendation.id)}
                      disabled={updateMutation.isPending}
                    >
                      <XCircle className="mr-1 h-3 w-3" />
                      Dismiss
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleApply(recommendation.id)}
                      disabled={updateMutation.isPending}
                    >
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle,
  BarChart3,
  Zap
} from "lucide-react";

interface PerformanceAnalysisProps {
  campaignId: number;
}

export default function PerformanceAnalysis({ campaignId }: PerformanceAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const analyzeMutation = useMutation({
    mutationFn: backend.ai.analyzeCampaign,
    onSuccess: (data) => {
      setIsAnalyzing(false);
      queryClient.invalidateQueries({ queryKey: ["ai-recommendations"] });
      toast({
        title: "Analysis complete",
        description: `Generated ${data.recommendations.length} optimization recommendations.`,
      });
    },
    onError: (error) => {
      setIsAnalyzing(false);
      console.error("Failed to analyze campaign:", error);
      toast({
        title: "Analysis failed",
        description: "Failed to analyze campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const { data: analysisData } = useQuery({
    queryKey: ["campaign-analysis", campaignId],
    queryFn: () => analyzeMutation.data,
    enabled: !!analyzeMutation.data,
  });

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    analyzeMutation.mutate({ campaignId });
  };

  const analysis = analysisData?.analysis;
  const recommendations = analysisData?.recommendations || [];

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Needs Improvement";
  };

  return (
    <div className="space-y-6">
      {/* Analysis Trigger */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Performance Analysis
          </CardTitle>
          <CardDescription>
            Get AI-powered insights and optimization recommendations for your campaign
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleAnalyze}
            disabled={isAnalyzing || analyzeMutation.isPending}
            className="w-full"
          >
            <Zap className="mr-2 h-4 w-4" />
            {isAnalyzing ? "Analyzing Campaign..." : "Run AI Analysis"}
          </Button>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Performance Analysis Results
            </CardTitle>
            <CardDescription>
              AI-generated insights based on your campaign data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Performance Score */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Performance Score</span>
                <span className={`text-lg font-bold ${getPerformanceColor(analysis.performanceScore)}`}>
                  {analysis.performanceScore}/100
                </span>
              </div>
              <Progress value={analysis.performanceScore} className="h-2" />
              <p className="text-sm text-muted-foreground">
                {getPerformanceLabel(analysis.performanceScore)} - {analysis.performanceScore >= 60 
                  ? "Your campaign is performing well" 
                  : "There's room for improvement"}
              </p>
            </div>

            {/* Key Metrics vs Benchmarks */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Click-Through Rate</h4>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">
                    {(analysis.trends.ctr * 100).toFixed(2)}%
                  </span>
                  <Badge variant={analysis.trends.ctr >= analysis.benchmarks.industryAvgCtr ? "default" : "destructive"}>
                    {analysis.trends.ctr >= analysis.benchmarks.industryAvgCtr ? (
                      <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                      <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    vs {(analysis.benchmarks.industryAvgCtr * 100).toFixed(2)}%
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Cost Per Click</h4>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">
                    ${analysis.trends.cpc.toFixed(2)}
                  </span>
                  <Badge variant={analysis.trends.cpc <= analysis.benchmarks.industryAvgCpc ? "default" : "destructive"}>
                    {analysis.trends.cpc <= analysis.benchmarks.industryAvgCpc ? (
                      <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                      <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    vs ${analysis.benchmarks.industryAvgCpc.toFixed(2)}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Conversion Rate</h4>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">
                    {(analysis.trends.conversionRate * 100).toFixed(2)}%
                  </span>
                  <Badge variant={analysis.trends.conversionRate >= analysis.benchmarks.industryAvgConversionRate ? "default" : "destructive"}>
                    {analysis.trends.conversionRate >= analysis.benchmarks.industryAvgConversionRate ? (
                      <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                      <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    vs {(analysis.benchmarks.industryAvgConversionRate * 100).toFixed(2)}%
                  </Badge>
                </div>
              </div>
            </div>

            {/* Issues and Opportunities */}
            <div className="grid gap-4 md:grid-cols-2">
              {analysis.issues.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    Issues Identified
                  </h4>
                  <ul className="space-y-1">
                    {analysis.issues.map((issue, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="w-1 h-1 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.opportunities.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Opportunities
                  </h4>
                  <ul className="space-y-1">
                    {analysis.opportunities.map((opportunity, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="w-1 h-1 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                        {opportunity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Recommendations Summary */}
            {recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">AI Recommendations Generated</h4>
                <div className="flex flex-wrap gap-2">
                  {recommendations.map((rec) => (
                    <Badge key={rec.id} variant="outline">
                      {rec.type}: {rec.impactScore}% impact
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  {recommendations.length} optimization recommendations have been generated. 
                  Check the recommendations section below for detailed suggestions.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

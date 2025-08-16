import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lightbulb, Settings, TestTube2 } from "lucide-react";
import OptimizationRecommendations from "../../components/OptimizationRecommendations";
import AutomationRules from "../../components/AutomationRules";

export default function OptimizationCenter() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Optimization Center</h1>
        <p className="text-muted-foreground">
          Improve campaign performance with AI insights and automation.
        </p>
      </div>

      <Tabs defaultValue="recommendations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="recommendations">
            <Lightbulb className="mr-2 h-4 w-4" />
            AI Recommendations
          </TabsTrigger>
          <TabsTrigger value="automation">
            <Settings className="mr-2 h-4 w-4" />
            Automation Rules
          </TabsTrigger>
          <TabsTrigger value="testing">
            <TestTube2 className="mr-2 h-4 w-4" />
            A/B Testing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations">
          <OptimizationRecommendations />
        </TabsContent>

        <TabsContent value="automation">
          <AutomationRules />
        </TabsContent>

        <TabsContent value="testing">
          <Card className="bg-white rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle>A/B Testing Management</CardTitle>
              <CardDescription>
                Set up and manage A/B tests for your campaigns.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <TestTube2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  A/B Testing Management coming soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

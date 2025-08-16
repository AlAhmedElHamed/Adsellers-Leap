import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import type { AutomationRule } from "~backend/automation/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { 
  Settings, 
  Play, 
  Pause, 
  Plus, 
  Trash2, 
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import AutomationRuleDialog from "./AutomationRuleDialog";

export default function AutomationRules() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rulesData, isLoading } = useQuery({
    queryKey: ["automation-rules"],
    queryFn: () => backend.automation.listRules({}),
  });

  const updateMutation = useMutation({
    mutationFn: backend.automation.updateRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automation-rules"] });
      toast({
        title: "Rule updated",
        description: "The automation rule has been updated.",
      });
    },
    onError: (error) => {
      console.error("Failed to update rule:", error);
      toast({
        title: "Error",
        description: "Failed to update automation rule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: backend.automation.deleteRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automation-rules"] });
      toast({
        title: "Rule deleted",
        description: "The automation rule has been deleted.",
      });
    },
    onError: (error) => {
      console.error("Failed to delete rule:", error);
      toast({
        title: "Error",
        description: "Failed to delete automation rule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const executeMutation = useMutation({
    mutationFn: backend.automation.executeRules,
    onSuccess: (data) => {
      toast({
        title: "Rules executed",
        description: `Executed ${data.rulesExecuted} rules and performed ${data.actionsPerformed} actions.`,
      });
    },
    onError: (error) => {
      console.error("Failed to execute rules:", error);
      toast({
        title: "Error",
        description: "Failed to execute automation rules. Please try again.",
        variant: "destructive",
      });
    },
  });

  const rules = rulesData?.rules || [];

  const handleToggleEnabled = (ruleId: number, enabled: boolean) => {
    updateMutation.mutate({ id: ruleId, enabled });
  };

  const handleDeleteRule = (ruleId: number) => {
    if (confirm("Are you sure you want to delete this automation rule?")) {
      deleteMutation.mutate({ id: ruleId });
    }
  };

  const handleExecuteRules = () => {
    executeMutation.mutate();
  };

  const getRuleTypeColor = (type: string) => {
    switch (type) {
      case "performance": return "bg-blue-100 text-blue-800";
      case "budget": return "bg-green-100 text-green-800";
      case "schedule": return "bg-purple-100 text-purple-800";
      case "custom": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getConditionSummary = (rule: AutomationRule) => {
    if (rule.conditions.length === 0) return "No conditions";
    if (rule.conditions.length === 1) {
      const condition = rule.conditions[0];
      return `${condition.metric} ${condition.operator.replace("_", " ")} ${condition.threshold}`;
    }
    return `${rule.conditions.length} conditions`;
  };

  const getActionSummary = (rule: AutomationRule) => {
    if (rule.actions.length === 0) return "No actions";
    if (rule.actions.length === 1) {
      return rule.actions[0].type.replace("_", " ");
    }
    return `${rule.actions.length} actions`;
  };

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl shadow-sm">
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
    <Card className="bg-white rounded-xl shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Automation Rules
            </CardTitle>
            <CardDescription>
              Automated actions based on campaign performance conditions
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleExecuteRules}
              disabled={executeMutation.isPending}
            >
              <Zap className="mr-2 h-4 w-4" />
              {executeMutation.isPending ? "Executing..." : "Execute Now"}
            </Button>
            <Button onClick={() => setShowCreateDialog(true)} className="bg-[#025964] text-white hover:bg-[#025964]/90">
              <Plus className="mr-2 h-4 w-4" />
              Create Rule
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {rules.length === 0 ? (
          <div className="text-center py-8">
            <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No automation rules created yet.
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Create rules to automatically manage your campaigns based on performance.
            </p>
            <Button 
              className="mt-4 bg-[#025964] text-white hover:bg-[#025964]/90" 
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Rule
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {rules.map((rule) => (
              <div key={rule.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{rule.name}</h4>
                      <Badge className={getRuleTypeColor(rule.ruleType)}>
                        {rule.ruleType}
                      </Badge>
                      {rule.enabled ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <Pause className="mr-1 h-3 w-3" />
                          Inactive
                        </Badge>
                      )}
                    </div>
                    {rule.description && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {rule.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Conditions: {getConditionSummary(rule)}</span>
                      <span>Actions: {getActionSummary(rule)}</span>
                      {rule.lastExecuted && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Last run: {new Date(rule.lastExecuted).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={(enabled) => handleToggleEnabled(rule.id, enabled)}
                      disabled={updateMutation.isPending}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteRule(rule.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Detailed conditions and actions */}
                <div className="grid gap-3 md:grid-cols-2 text-sm">
                  <div>
                    <h5 className="font-medium mb-1">Conditions:</h5>
                    <ul className="space-y-1">
                      {rule.conditions.map((condition, index) => (
                        <li key={index} className="text-muted-foreground">
                          • {condition.metric.replace("_", " ")} {condition.operator.replace("_", " ")} {condition.threshold}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium mb-1">Actions:</h5>
                    <ul className="space-y-1">
                      {rule.actions.map((action, index) => (
                        <li key={index} className="text-muted-foreground">
                          • {action.type.replace("_", " ")}
                          {action.type === "adjust_budget" && action.parameters.value && (
                            <span> ({action.parameters.adjustment_type}: {action.parameters.value})</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AutomationRuleDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["automation-rules"] });
          setShowCreateDialog(false);
        }}
      />
    </Card>
  );
}

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import backend from "~backend/client";
import type { AutomationRuleType, AutomationCondition, AutomationAction } from "~backend/automation/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2 } from "lucide-react";

interface AutomationRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function AutomationRuleDialog({ open, onOpenChange, onSuccess }: AutomationRuleDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ruleType, setRuleType] = useState<AutomationRuleType>("performance");
  const [enabled, setEnabled] = useState(true);
  const [conditions, setConditions] = useState<AutomationCondition[]>([
    { metric: "ctr", operator: "less_than", threshold: 1.0 }
  ]);
  const [actions, setActions] = useState<AutomationAction[]>([
    { type: "pause_campaign", parameters: {} }
  ]);
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: backend.automation.createRule,
    onSuccess: () => {
      toast({
        title: "Automation rule created",
        description: "Your automation rule has been created successfully.",
      });
      resetForm();
      onSuccess();
    },
    onError: (error) => {
      console.error("Failed to create automation rule:", error);
      toast({
        title: "Error",
        description: "Failed to create automation rule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setName("");
    setDescription("");
    setRuleType("performance");
    setEnabled(true);
    setConditions([{ metric: "ctr", operator: "less_than", threshold: 1.0 }]);
    setActions([{ type: "pause_campaign", parameters: {} }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || conditions.length === 0 || actions.length === 0) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields and add at least one condition and action.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name,
      description: description || undefined,
      ruleType,
      conditions,
      actions,
      enabled,
    });
  };

  const addCondition = () => {
    setConditions([...conditions, { metric: "ctr", operator: "less_than", threshold: 1.0 }]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index: number, field: keyof AutomationCondition, value: any) => {
    const updated = [...conditions];
    updated[index] = { ...updated[index], [field]: value };
    setConditions(updated);
  };

  const addAction = () => {
    setActions([...actions, { type: "pause_campaign", parameters: {} }]);
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const updateAction = (index: number, field: keyof AutomationAction, value: any) => {
    const updated = [...actions];
    updated[index] = { ...updated[index], [field]: value };
    setActions(updated);
  };

  const updateActionParameter = (index: number, param: string, value: any) => {
    const updated = [...actions];
    updated[index] = {
      ...updated[index],
      parameters: { ...updated[index].parameters, [param]: value }
    };
    setActions(updated);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const getMetricLabel = (metric: string) => {
    const labels: Record<string, string> = {
      ctr: "Click-Through Rate (%)",
      cpc: "Cost Per Click ($)",
      cpm: "Cost Per Mille ($)",
      conversion_rate: "Conversion Rate (%)",
      budget_utilization: "Budget Utilization (%)",
      spend_velocity: "Daily Spend ($)",
      cost_per_conversion: "Cost Per Conversion ($)"
    };
    return labels[metric] || metric;
  };

  const getOperatorLabel = (operator: string) => {
    const labels: Record<string, string> = {
      greater_than: "Greater than",
      less_than: "Less than",
      greater_than_or_equal: "Greater than or equal",
      less_than_or_equal: "Less than or equal",
      equals: "Equals"
    };
    return labels[operator] || operator;
  };

  const getActionLabel = (actionType: string) => {
    const labels: Record<string, string> = {
      pause_campaign: "Pause Campaign",
      resume_campaign: "Resume Campaign",
      adjust_budget: "Adjust Budget",
      send_notification: "Send Notification"
    };
    return labels[actionType] || actionType;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Automation Rule</DialogTitle>
          <DialogDescription>
            Set up automated actions based on campaign performance conditions.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Rule Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter rule name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this rule does..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ruleType">Rule Type</Label>
                <Select value={ruleType} onValueChange={(value) => setRuleType(value as AutomationRuleType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="budget">Budget</SelectItem>
                    <SelectItem value="schedule">Schedule</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="enabled">Enabled</Label>
                <div className="flex items-center space-x-2 pt-2">
                  <Switch
                    id="enabled"
                    checked={enabled}
                    onCheckedChange={setEnabled}
                  />
                  <span className="text-sm text-muted-foreground">
                    {enabled ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conditions</CardTitle>
                <Button type="button" variant="outline" size="sm" onClick={addCondition}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Condition
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {conditions.map((condition, index) => (
                <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <Select
                      value={condition.metric}
                      onValueChange={(value) => updateCondition(index, "metric", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ctr">CTR (%)</SelectItem>
                        <SelectItem value="cpc">CPC ($)</SelectItem>
                        <SelectItem value="cpm">CPM ($)</SelectItem>
                        <SelectItem value="conversion_rate">Conversion Rate (%)</SelectItem>
                        <SelectItem value="budget_utilization">Budget Utilization (%)</SelectItem>
                        <SelectItem value="spend_velocity">Daily Spend ($)</SelectItem>
                        <SelectItem value="cost_per_conversion">Cost Per Conversion ($)</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      value={condition.operator}
                      onValueChange={(value) => updateCondition(index, "operator", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="greater_than">Greater than</SelectItem>
                        <SelectItem value="less_than">Less than</SelectItem>
                        <SelectItem value="greater_than_or_equal">Greater than or equal</SelectItem>
                        <SelectItem value="less_than_or_equal">Less than or equal</SelectItem>
                        <SelectItem value="equals">Equals</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      step="0.01"
                      value={condition.threshold}
                      onChange={(e) => updateCondition(index, "threshold", parseFloat(e.target.value))}
                      placeholder="Threshold"
                    />
                  </div>
                  
                  {conditions.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeCondition(index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
              {conditions.length > 1 && (
                <div className="text-sm text-muted-foreground">
                  All conditions must be met for actions to execute (AND logic)
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Actions</CardTitle>
                <Button type="button" variant="outline" size="sm" onClick={addAction}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Action
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {actions.map((action, index) => (
                <div key={index} className="p-3 border rounded-lg space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <Select
                        value={action.type}
                        onValueChange={(value) => updateAction(index, "type", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pause_campaign">Pause Campaign</SelectItem>
                          <SelectItem value="resume_campaign">Resume Campaign</SelectItem>
                          <SelectItem value="adjust_budget">Adjust Budget</SelectItem>
                          <SelectItem value="send_notification">Send Notification</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {actions.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeAction(index)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>

                  {/* Action-specific parameters */}
                  {action.type === "adjust_budget" && (
                    <div className="grid grid-cols-2 gap-2">
                      <Select
                        value={action.parameters.adjustment_type || "percentage"}
                        onValueChange={(value) => updateActionParameter(index, "adjustment_type", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                          <SelectItem value="set">Set To</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        step="0.01"
                        value={action.parameters.value || ""}
                        onChange={(e) => updateActionParameter(index, "value", parseFloat(e.target.value))}
                        placeholder={action.parameters.adjustment_type === "percentage" ? "%" : "$"}
                      />
                    </div>
                  )}

                  {action.type === "send_notification" && (
                    <Input
                      value={action.parameters.message || ""}
                      onChange={(e) => updateActionParameter(index, "message", e.target.value)}
                      placeholder="Notification message"
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-[#025964] text-white hover:bg-[#025964]/90">
              {createMutation.isPending ? "Creating..." : "Create Rule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

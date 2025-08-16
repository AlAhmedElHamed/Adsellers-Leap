import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Zap } from "lucide-react";

export default function SubscriptionManager() {
  const { data, isLoading } = useQuery({
    queryKey: ["billing-subscription"],
    queryFn: () => ({
      plan: "Professional",
      status: "active",
      price: 99,
      currency: "USD",
      nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      teamMembers: {
        used: 12,
        limit: 25,
      },
      clients: {
        used: 8,
        limit: 15,
      },
      aiCredits: {
        used: 150,
        limit: 500,
      },
    }),
  });

  if (isLoading) {
    return <div>Loading subscription details...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Subscription & Billing
        </CardTitle>
        <CardDescription>
          Manage your subscription plan and view usage details.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Plan</p>
              <p className="text-xl font-bold">{data?.plan}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Next Bill</p>
              <p className="text-xl font-bold">
                ${data?.price}/{data?.currency === "USD" ? "mo" : data?.currency}
              </p>
            </div>
            <Badge className={data?.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
              {data?.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Next billing date: {data?.nextBillingDate.toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">Usage this period</h4>
          <div className="space-y-2">
            <p className="text-sm">Team Members: {data?.teamMembers.used} / {data?.teamMembers.limit}</p>
            <p className="text-sm">Clients: {data?.clients.used} / {data?.clients.limit}</p>
            <p className="text-sm">AI Credits: {data?.aiCredits.used} / {data?.aiCredits.limit}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button>
            <Zap className="mr-2 h-4 w-4" />
            Upgrade Plan
          </Button>
          <Button variant="outline">Manage Subscription</Button>
        </div>
      </CardContent>
    </Card>
  );
}

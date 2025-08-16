import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, FileText } from "lucide-react";
import SubscriptionManager from "../../components/billing/SubscriptionManager";

export default function Billing() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing & Subscriptions</h1>
        <p className="text-muted-foreground">
          Manage your payment methods, subscriptions, and view your invoice history.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <SubscriptionManager />

        <Card className="bg-white rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Invoice History
            </CardTitle>
            <CardDescription>
              Your past invoices and payment history.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted-foreground">No invoices to display yet.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

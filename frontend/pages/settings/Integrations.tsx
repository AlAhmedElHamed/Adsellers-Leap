import ConnectionManager from "../../components/integrations/ConnectionManager";
import { useLocation } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function Integrations() {
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (location.state?.error) {
      toast({
        title: "Connection Failed",
        description: location.state.error,
        variant: "destructive",
      });
    }
  }, [location.state, toast]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Integrations</h1>
        <p className="text-muted-foreground">
          Connect your advertising accounts to get started.
        </p>
      </div>
      {location.state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Failed</AlertTitle>
          <AlertDescription>{location.state.error}</AlertDescription>
        </Alert>
      )}
      <ConnectionManager />
    </div>
  );
}

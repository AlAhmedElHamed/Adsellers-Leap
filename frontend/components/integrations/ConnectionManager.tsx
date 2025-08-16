import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plug, Link, Unlink } from "lucide-react";
import type { Platform } from "~backend/integrations/types";
import { useToast } from "@/components/ui/use-toast";

const platformInfo = {
  google: { name: "Google Ads", icon: "https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png" },
  facebook: { name: "Meta (Facebook)", icon: "https://static.xx.fbcdn.net/rsrc.php/y1/r/4lCu2zih0ca.svg" },
  tiktok: { name: "TikTok Ads", icon: "https://www.tiktok.com/favicon.ico" },
  snapchat: { name: "Snapchat Ads", icon: "https://www.snapchat.com/favicon.ico" },
  linkedin: { name: "LinkedIn Ads", icon: "https://www.linkedin.com/favicon.ico" },
};

export default function ConnectionManager() {
  const { data, isLoading } = useQuery({
    queryKey: ["integrations-connections"],
    queryFn: () => backend.integrations.listConnections(),
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const getOAuthURLMutation = useMutation({
    mutationFn: backend.integrations.getOAuthURL,
    onSuccess: (data) => {
      window.location.href = data.url;
    },
    onError: (error) => {
      console.error("Failed to get OAuth URL:", error);
      toast({
        title: "Connection Error",
        description: "Could not initiate connection. Please try again.",
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: backend.integrations.disconnect,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["integrations-connections"] });
      toast({
        title: "Disconnected",
        description: `The ${variables.platform} integration has been disconnected.`,
      });
    },
    onError: (error) => {
      console.error("Failed to disconnect:", error);
      toast({
        title: "Disconnection Error",
        description: "Could not disconnect the platform. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConnect = (platform: Platform) => {
    const redirectUri = `${window.location.origin}/settings/integrations/callback/${platform}`;
    getOAuthURLMutation.mutate({ platform, redirectUri });
  };

  const handleDisconnect = (platform: Platform) => {
    disconnectMutation.mutate({ platform });
  };

  const connections = data?.connections || [];

  const getConnectionStatus = (platform: Platform) => {
    return connections.find(c => c.platform === platform) || { status: "disconnected" };
  };

  if (isLoading) {
    return <div>Loading connections...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plug className="h-5 w-5" />
          Platform Integrations
        </CardTitle>
        <CardDescription>
          Connect your ad accounts to enable automated campaign management.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(platformInfo).map(([platform, info]) => {
          const connection = getConnectionStatus(platform as Platform);
          const isConnected = connection.status === "connected";
          
          return (
            <div key={platform} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <img src={info.icon} alt={info.name} className="h-8 w-8 object-contain" />
                <div>
                  <p className="font-medium">{info.name}</p>
                  <Badge variant={isConnected ? "default" : "secondary"}>
                    {isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
              </div>
              <Button 
                variant={isConnected ? "destructive" : "default"}
                onClick={() => isConnected ? handleDisconnect(platform as Platform) : handleConnect(platform as Platform)}
                disabled={getOAuthURLMutation.isPending || disconnectMutation.isPending}
              >
                {isConnected ? (
                  <>
                    <Unlink className="mr-2 h-4 w-4" />
                    Disconnect
                  </>
                ) : (
                  <>
                    <Link className="mr-2 h-4 w-4" />
                    Connect
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

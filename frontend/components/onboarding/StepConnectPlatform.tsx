import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, Unlink, Loader2, CheckCircle } from "lucide-react";
import type { Platform } from "~backend/integrations/types";

const platformInfo = {
  google: { name: "Google Ads", icon: "https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png" },
  facebook: { name: "Meta (Facebook)", icon: "https://static.xx.fbcdn.net/rsrc.php/y1/r/4lCu2zih0ca.svg" },
  tiktok: { name: "TikTok Ads", icon: "https://www.tiktok.com/favicon.ico" },
  snapchat: { name: "Snapchat Ads", icon: "https://www.snapchat.com/favicon.ico" },
  linkedin: { name: "LinkedIn Ads", icon: "https://www.linkedin.com/favicon.ico" },
};

interface StepConnectPlatformProps {
  onNext: () => void;
}

export default function StepConnectPlatform({ onNext }: StepConnectPlatformProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["integrations-connections"],
    queryFn: () => backend.integrations.listConnections(),
    refetchInterval: 3000, // Poll for connections every 3 seconds
  });

  const connections = data?.connections || [];
  const isConnected = connections.some(c => c.status === "connected");

  const getConnectionStatus = (platform: Platform) => {
    return connections.find(c => c.platform === platform) || { status: "disconnected" };
  };

  const handleConnect = (platform: Platform) => {
    // In a real app, this would open a new window for OAuth
    alert(`Connecting to ${platformInfo[platform].name}... (This is a mock action)`);
    // For demo purposes, we'll manually update the state after a delay
    setTimeout(() => {
      // This would be handled by the backend webhook in a real app
      // Here we just refetch to simulate the update
    }, 5000);
  };

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold">Connect an Ad Platform</h2>
      <p className="text-muted-foreground mt-2">
        To get started, you need to connect at least one advertising account.
      </p>

      <div className="space-y-4 my-8">
        {Object.entries(platformInfo).map(([platform, info]) => {
          const connection = getConnectionStatus(platform as Platform);
          const platformIsConnected = connection.status === "connected";
          
          return (
            <div key={platform} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <img src={info.icon} alt={info.name} className="h-8 w-8 object-contain" />
                <div>
                  <p className="font-medium">{info.name}</p>
                  <Badge variant={platformIsConnected ? "default" : "secondary"}>
                    {platformIsConnected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
              </div>
              <Button 
                variant={platformIsConnected ? "outline" : "default"}
                onClick={() => handleConnect(platform as Platform)}
                disabled={platformIsConnected}
              >
                {platformIsConnected ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                    Connected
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
      </div>

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!isConnected || isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Next
        </Button>
      </div>
    </div>
  );
}

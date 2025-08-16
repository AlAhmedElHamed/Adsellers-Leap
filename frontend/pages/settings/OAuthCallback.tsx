import { useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import backend from "~backend/client";
import { Loader2 } from "lucide-react";

export default function OAuthCallback() {
  const { platform } = useParams<{ platform: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (platform && code && state) {
      backend.integrations.oauthCallback({ platform, code, state })
        .then(() => {
          // Success, redirect to integrations page
          navigate("/settings/integrations", { replace: true });
        })
        .catch((error) => {
          console.error("OAuth callback error:", error);
          // Redirect to integrations page with an error message
          navigate("/settings/integrations", { state: { error: "Failed to connect platform." }, replace: true });
        });
    } else {
      // Invalid callback params, redirect
      navigate("/settings/integrations", { state: { error: "Invalid callback from platform." }, replace: true });
    }
  }, [platform, searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Connecting to {platform}...</p>
      </div>
    </div>
  );
}

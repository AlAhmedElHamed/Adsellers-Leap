import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import type { UserRole } from "~backend/teams/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Logo from "../components/Logo";
import StepWelcome from "../components/onboarding/StepWelcome";
import StepConnectPlatform from "../components/onboarding/StepConnectPlatform";
import StepInviteTeam from "../components/onboarding/StepInviteTeam";
import StepFinish from "../components/onboarding/StepFinish";
import { useLocation } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const stepsByRole: Record<UserRole, string[]> = {
  superadmin: ['welcome', 'finish'],
  admin: ['welcome', 'finish'],
  agency: ['welcome', 'connect', 'invite', 'finish'],
  media_buyer: ['welcome', 'connect', 'finish'],
  support: ['welcome', 'finish'],
};

export default function Onboarding() {
  const { user, completeOnboarding } = useAuth();
  const [stepIndex, setStepIndex] = useState(0);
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

  if (!user) return null;

  const steps = stepsByRole[user.role];
  const currentStep = steps[stepIndex];
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const nextStep = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handleFinish = async () => {
    await completeOnboarding();
    // App.tsx will handle the redirect automatically
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return <StepWelcome onNext={nextStep} userName={user.name} />;
      case 'connect':
        return <StepConnectPlatform onNext={nextStep} />;
      case 'invite':
        return <StepInviteTeam onNext={nextStep} onSkip={nextStep} />;
      case 'finish':
        return <StepFinish onFinish={handleFinish} />;
      default:
        return <StepWelcome onNext={nextStep} userName={user.name} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>
        {location.state?.error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Connection Failed</AlertTitle>
            <AlertDescription>{location.state.error}</AlertDescription>
          </Alert>
        )}
        <Card className="shadow-lg">
          <CardHeader>
            <Progress value={progress} className="w-full" />
          </CardHeader>
          <CardContent className="p-8">
            {renderStep()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

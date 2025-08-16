import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface StepFinishProps {
  onFinish: () => void;
}

export default function StepFinish({ onFinish }: StepFinishProps) {
  return (
    <div className="text-center">
      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold">You're all set!</h2>
      <p className="text-muted-foreground mt-2">
        Your account is ready. Let's start optimizing your campaigns.
      </p>
      <Button onClick={onFinish} className="mt-8" size="lg">
        Go to Dashboard
      </Button>
    </div>
  );
}

import { Button } from "@/components/ui/button";

interface StepWelcomeProps {
  onNext: () => void;
  userName: string;
}

export default function StepWelcome({ onNext, userName }: StepWelcomeProps) {
  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold">Welcome to Sequence, {userName}!</h2>
      <p className="text-muted-foreground mt-2">
        Let's get your account set up in just a few steps.
      </p>
      <Button onClick={onNext} className="mt-8" size="lg">
        Get Started
      </Button>
    </div>
  );
}

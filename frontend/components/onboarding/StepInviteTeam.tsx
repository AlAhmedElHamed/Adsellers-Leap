import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Mail, Plus, UserPlus } from "lucide-react";

interface StepInviteTeamProps {
  onNext: () => void;
  onSkip: () => void;
}

export default function StepInviteTeam({ onNext, onSkip }: StepInviteTeamProps) {
  const [invites, setInvites] = useState<string[]>([""]);
  const { toast } = useToast();

  const handleInviteChange = (index: number, value: string) => {
    const newInvites = [...invites];
    newInvites[index] = value;
    setInvites(newInvites);
  };

  const addInviteField = () => {
    setInvites([...invites, ""]);
  };

  const handleSendInvites = () => {
    const validEmails = invites.filter(email => email.trim() !== "");
    if (validEmails.length === 0) {
      toast({
        title: "No emails entered",
        description: "Please enter at least one email to send invites.",
        variant: "destructive",
      });
      return;
    }
    // In a real app, you would call the backend here
    toast({
      title: "Invitations Sent!",
      description: `Successfully sent invites to ${validEmails.join(", ")}.`,
    });
    onNext();
  };

  return (
    <div className="text-center">
      <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold">Invite Your Team</h2>
      <p className="text-muted-foreground mt-2">
        Get your team on board to start collaborating. You can always do this later.
      </p>

      <div className="space-y-4 my-8 text-left max-w-md mx-auto">
        {invites.map((email, index) => (
          <div key={index} className="space-y-2">
            <Label htmlFor={`invite-${index}`}>Team Member's Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id={`invite-${index}`}
                type="email"
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => handleInviteChange(index, e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={addInviteField} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add another
        </Button>
      </div>

      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onSkip}>
          Skip for now
        </Button>
        <Button onClick={handleSendInvites}>
          Send Invites & Continue
        </Button>
      </div>
    </div>
  );
}

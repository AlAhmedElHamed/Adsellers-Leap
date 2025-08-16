import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import backend from "~backend/client";
import type { UserRole } from "~backend/teams/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

interface InviteTeamMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  invitedBy: string;
  onSuccess: () => void;
}

export default function InviteTeamMemberDialog({ 
  open, 
  onOpenChange, 
  teamId, 
  invitedBy, 
  onSuccess 
}: InviteTeamMemberDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("media_buyer");
  const { toast } = useToast();

  const inviteMutation = useMutation({
    mutationFn: backend.teams.createInvitation,
    onSuccess: () => {
      toast({
        title: "Invitation sent",
        description: "Team invitation has been sent successfully.",
      });
      resetForm();
      onSuccess();
    },
    onError: (error) => {
      console.error("Failed to send invitation:", error);
      toast({
        title: "Error",
        description: "Failed to send invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setEmail("");
    setRole("media_buyer");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        title: "Missing email",
        description: "Please enter an email address.",
        variant: "destructive",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    inviteMutation.mutate({
      teamId,
      email: email.trim(),
      role,
      invitedBy,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>
            Send an invitation to join your team. They'll receive an email with instructions.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role *</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Admin</span>
                    <span className="text-xs text-muted-foreground">Full access to all features</span>
                  </div>
                </SelectItem>
                <SelectItem value="agency">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Agency</span>
                    <span className="text-xs text-muted-foreground">Manage teams and clients</span>
                  </div>
                </SelectItem>
                <SelectItem value="media_buyer">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Media Buyer</span>
                    <span className="text-xs text-muted-foreground">Execute campaigns and manage leads</span>
                  </div>
                </SelectItem>
                <SelectItem value="support">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Support</span>
                    <span className="text-xs text-muted-foreground">View-only access and support tasks</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg bg-muted p-3 text-sm">
            <h4 className="font-medium mb-2">Role Permissions:</h4>
            <ul className="space-y-1 text-muted-foreground">
              {role === "admin" && (
                <>
                  <li>• Full team and client management</li>
                  <li>• Create, edit, and delete campaigns</li>
                  <li>• Access all analytics and reports</li>
                  <li>• Manage automation rules</li>
                </>
              )}
              {role === "agency" && (
                <>
                  <li>• Manage team members and clients</li>
                  <li>• Create, edit, and delete campaigns</li>
                  <li>• Access all analytics and reports</li>
                  <li>• Manage automation rules</li>
                </>
              )}
              {role === "media_buyer" && (
                <>
                  <li>• Create and edit campaigns</li>
                  <li>• Manage leads and view analytics</li>
                  <li>• Access reports and basic automation</li>
                  <li>• Cannot manage team or delete campaigns</li>
                </>
              )}
              {role === "support" && (
                <>
                  <li>• View analytics and reports</li>
                  <li>• Manage leads and provide support</li>
                  <li>• Cannot create or edit campaigns</li>
                  <li>• Read-only access to most features</li>
                </>
              )}
            </ul>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={inviteMutation.isPending} className="bg-[#025964] text-white hover:bg-[#025964]/90">
              {inviteMutation.isPending ? "Sending..." : "Send Invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";

interface CreateClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  onSuccess: () => void;
}

export default function CreateClientDialog({ open, onOpenChange, teamId, onSuccess }: CreateClientDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: membersData } = useQuery({
    queryKey: ["team-members", teamId],
    queryFn: () => backend.teams.listTeamMembers({ teamId }),
    enabled: !!teamId && open,
  });

  const createMutation = useMutation({
    mutationFn: backend.teams.createClient,
    onSuccess: () => {
      toast({
        title: "Client created",
        description: "The client has been added successfully.",
      });
      resetForm();
      onSuccess();
    },
    onError: (error) => {
      console.error("Failed to create client:", error);
      toast({
        title: "Error",
        description: "Failed to create client. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setName("");
    setDescription("");
    setIndustry("");
    setContactEmail("");
    setContactPhone("");
    setAssignedUserIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: "Missing client name",
        description: "Please enter a client name.",
        variant: "destructive",
      });
      return;
    }

    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
      industry: industry.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      contactPhone: contactPhone.trim() || undefined,
      teamId,
      assignedUserIds,
    });
  };

  const handleUserAssignment = (userId: string, checked: boolean) => {
    if (checked) {
      setAssignedUserIds([...assignedUserIds, userId]);
    } else {
      setAssignedUserIds(assignedUserIds.filter(id => id !== userId));
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const members = membersData?.members || [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
          <DialogDescription>
            Add a client to your team and assign team members to manage their campaigns.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Client Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter client name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the client's business..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., E-commerce, SaaS"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone number"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactEmail">Contact Email</Label>
            <Input
              id="contactEmail"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="client@example.com"
            />
          </div>

          {members.length > 0 && (
            <div className="space-y-2">
              <Label>Assign Team Members</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto border rounded-lg p-3">
                {members.map((member) => (
                  <div key={member.userId} className="flex items-center space-x-2">
                    <Checkbox
                      id={member.userId}
                      checked={assignedUserIds.includes(member.userId)}
                      onCheckedChange={(checked) => 
                        handleUserAssignment(member.userId, checked as boolean)
                      }
                    />
                    <Label htmlFor={member.userId} className="text-sm">
                      {member.userName} ({member.userEmail}) - {member.role.replace("_", " ")}
                    </Label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Selected members will have access to this client's campaigns and data.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-[#025964] text-white hover:bg-[#025964]/90">
              {createMutation.isPending ? "Creating..." : "Create Client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

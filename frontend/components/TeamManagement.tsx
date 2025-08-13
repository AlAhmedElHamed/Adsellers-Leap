import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import type { Team, TeamMember, UserRole } from "~backend/teams/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { 
  Users, 
  Plus, 
  Mail, 
  Shield, 
  Settings, 
  Trash2,
  UserPlus,
  Crown,
  Edit
} from "lucide-react";
import CreateTeamDialog from "./CreateTeamDialog";
import InviteTeamMemberDialog from "./InviteTeamMemberDialog";
import CreateClientDialog from "./CreateClientDialog";

interface TeamManagementProps {
  currentUserId: string;
}

export default function TeamManagement({ currentUserId }: TeamManagementProps) {
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [showCreateTeamDialog, setShowCreateTeamDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showCreateClientDialog, setShowCreateClientDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: teamsData, isLoading: teamsLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => backend.teams.listTeams({}),
  });

  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ["team-members", selectedTeamId],
    queryFn: () => backend.teams.listTeamMembers({ teamId: selectedTeamId }),
    enabled: !!selectedTeamId,
  });

  const { data: clientsData, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients", selectedTeamId],
    queryFn: () => backend.teams.listClients({ teamId: selectedTeamId }),
    enabled: !!selectedTeamId,
  });

  const { data: invitationsData } = useQuery({
    queryKey: ["team-invitations", selectedTeamId],
    queryFn: () => backend.teams.listInvitations({ teamId: selectedTeamId, status: "pending" }),
    enabled: !!selectedTeamId,
  });

  const updateMemberMutation = useMutation({
    mutationFn: backend.teams.updateTeamMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      toast({
        title: "Member updated",
        description: "Team member has been updated successfully.",
      });
    },
    onError: (error) => {
      console.error("Failed to update member:", error);
      toast({
        title: "Error",
        description: "Failed to update team member. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: backend.teams.removeTeamMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      toast({
        title: "Member removed",
        description: "Team member has been removed successfully.",
      });
    },
    onError: (error) => {
      console.error("Failed to remove member:", error);
      toast({
        title: "Error",
        description: "Failed to remove team member. Please try again.",
        variant: "destructive",
      });
    },
  });

  const teams = teamsData?.teams || [];
  const members = membersData?.members || [];
  const clients = clientsData?.clients || [];
  const invitations = invitationsData?.invitations || [];

  const selectedTeam = teams.find(team => team.id === selectedTeamId);

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "admin": return "bg-red-100 text-red-800";
      case "agency": return "bg-purple-100 text-purple-800";
      case "media_buyer": return "bg-blue-100 text-blue-800";
      case "support": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin": return <Crown className="h-3 w-3" />;
      case "agency": return <Shield className="h-3 w-3" />;
      case "media_buyer": return <Users className="h-3 w-3" />;
      case "support": return <Settings className="h-3 w-3" />;
      default: return <Users className="h-3 w-3" />;
    }
  };

  const handleUpdateMemberRole = (userId: string, newRole: UserRole) => {
    if (!selectedTeamId) return;
    updateMemberMutation.mutate({
      teamId: selectedTeamId,
      userId,
      role: newRole,
    });
  };

  const handleRemoveMember = (userId: string) => {
    if (!selectedTeamId) return;
    if (confirm("Are you sure you want to remove this team member?")) {
      removeMemberMutation.mutate({
        teamId: selectedTeamId,
        userId,
      });
    }
  };

  if (teamsLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Management
              </CardTitle>
              <CardDescription>
                Manage your teams, members, and client assignments
              </CardDescription>
            </div>
            <Button onClick={() => setShowCreateTeamDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Team
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No teams created yet.
              </p>
              <Button 
                className="mt-4" 
                onClick={() => setShowCreateTeamDialog(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Team
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="team-select">Select Team</Label>
                <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a team to manage" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name} ({team.memberCount} members)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedTeam && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium">{selectedTeam.name}</h3>
                      {selectedTeam.description && (
                        <p className="text-sm text-muted-foreground">{selectedTeam.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCreateClientDialog(true)}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Add Client
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowInviteDialog(true)}
                      >
                        <UserPlus className="mr-1 h-3 w-3" />
                        Invite Member
                      </Button>
                    </div>
                  </div>

                  <Tabs defaultValue="members" className="space-y-4">
                    <TabsList>
                      <TabsTrigger value="members">
                        Members ({members.length})
                      </TabsTrigger>
                      <TabsTrigger value="clients">
                        Clients ({clients.length})
                      </TabsTrigger>
                      <TabsTrigger value="invitations">
                        Pending Invitations ({invitations.length})
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="members" className="space-y-4">
                      {membersLoading ? (
                        <div className="space-y-2">
                          {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                          ))}
                        </div>
                      ) : members.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No team members yet
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {members.map((member) => (
                            <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex items-center gap-3">
                                <div>
                                  <p className="font-medium">{member.userName}</p>
                                  <p className="text-sm text-muted-foreground">{member.userEmail}</p>
                                </div>
                                <Badge className={getRoleColor(member.role)}>
                                  {getRoleIcon(member.role)}
                                  <span className="ml-1 capitalize">{member.role.replace("_", " ")}</span>
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <Select
                                  value={member.role}
                                  onValueChange={(value) => handleUpdateMemberRole(member.userId, value as UserRole)}
                                  disabled={updateMemberMutation.isPending}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="agency">Agency</SelectItem>
                                    <SelectItem value="media_buyer">Media Buyer</SelectItem>
                                    <SelectItem value="support">Support</SelectItem>
                                  </SelectContent>
                                </Select>
                                {member.userId !== currentUserId && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRemoveMember(member.userId)}
                                    disabled={removeMemberMutation.isPending}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="clients" className="space-y-4">
                      {clientsLoading ? (
                        <div className="space-y-2">
                          {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                          ))}
                        </div>
                      ) : clients.length === 0 ? (
                        <div className="text-center py-8">
                          <p className="text-sm text-muted-foreground">
                            No clients added yet
                          </p>
                          <Button 
                            className="mt-2" 
                            size="sm"
                            onClick={() => setShowCreateClientDialog(true)}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add First Client
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {clients.map((client) => (
                            <div key={client.id} className="p-3 border rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium">{client.name}</h4>
                                  {client.description && (
                                    <p className="text-sm text-muted-foreground">{client.description}</p>
                                  )}
                                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                                    {client.industry && <span>Industry: {client.industry}</span>}
                                    {client.contactEmail && <span>Contact: {client.contactEmail}</span>}
                                    <span>Assigned: {client.assignedUserIds.length} users</span>
                                  </div>
                                </div>
                                <Badge variant={client.isActive ? "default" : "secondary"}>
                                  {client.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="invitations" className="space-y-4">
                      {invitations.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No pending invitations
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {invitations.map((invitation) => (
                            <div key={invitation.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p className="font-medium">{invitation.email}</p>
                                  <p className="text-sm text-muted-foreground">
                                    Invited as {invitation.role.replace("_", " ")} • 
                                    Expires {new Date(invitation.expiresAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <Badge className={getRoleColor(invitation.role)}>
                                {getRoleIcon(invitation.role)}
                                <span className="ml-1 capitalize">{invitation.role.replace("_", " ")}</span>
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <CreateTeamDialog
        open={showCreateTeamDialog}
        onOpenChange={setShowCreateTeamDialog}
        ownerId={currentUserId}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["teams"] });
          setShowCreateTeamDialog(false);
        }}
      />

      {selectedTeamId && (
        <>
          <InviteTeamMemberDialog
            open={showInviteDialog}
            onOpenChange={setShowInviteDialog}
            teamId={selectedTeamId}
            invitedBy={currentUserId}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["team-invitations"] });
              setShowInviteDialog(false);
            }}
          />

          <CreateClientDialog
            open={showCreateClientDialog}
            onOpenChange={setShowCreateClientDialog}
            teamId={selectedTeamId}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["clients"] });
              setShowCreateClientDialog(false);
            }}
          />
        </>
      )}
    </div>
  );
}

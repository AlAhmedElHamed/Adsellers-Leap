import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Building, Activity, UserCheck } from "lucide-react";
import TeamManagement from "../components/TeamManagement";
import UserRoleIndicator from "../components/UserRoleIndicator";

export default function Team() {
  // For demo purposes, using a mock current user ID
  // In a real app, this would come from authentication context
  const currentUserId = "demo-user-id";

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ["team-activity"],
    queryFn: () => backend.teams.listActivityLogs({ limit: 20 }),
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["team-users"],
    queryFn: () => backend.teams.listUsers({ limit: 10 }),
  });

  const { data: clientsData, isLoading: clientsLoading } = useQuery({
    queryKey: ["team-clients"],
    queryFn: () => backend.teams.listClients({ limit: 10 }),
  });

  const activities = activityData?.logs || [];
  const users = usersData?.users || [];
  const clients = clientsData?.clients || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Team Collaboration</h1>
        <p className="text-muted-foreground">
          Manage your team, clients, and collaborate on advertising campaigns
        </p>
      </div>

      <Tabs defaultValue="management" className="space-y-6">
        <TabsList>
          <TabsTrigger value="management">Team Management</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
        </TabsList>

        <TabsContent value="management" className="space-y-6">
          <TeamManagement currentUserId={currentUserId} />
        </TabsContent>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Team Members Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
                <CardDescription>
                  Recent team members and their roles
                </CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : users.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No team members yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {users.slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <UserRoleIndicator role={user.role} size="sm" />
                          <Badge variant={user.status === "active" ? "default" : "secondary"}>
                            {user.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {users.length > 5 && (
                      <p className="text-sm text-muted-foreground text-center pt-2">
                        +{users.length - 5} more members
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Clients Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Clients
                </CardTitle>
                <CardDescription>
                  Active clients and their assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {clientsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : clients.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No clients added yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {clients.slice(0, 5).map((client) => (
                      <div key={client.id} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{client.name}</p>
                          <Badge variant={client.isActive ? "default" : "secondary"}>
                            {client.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {client.industry && <span>Industry: {client.industry}</span>}
                          <span>Assigned: {client.assignedUserIds.length} users</span>
                        </div>
                      </div>
                    ))}
                    {clients.length > 5 && (
                      <p className="text-sm text-muted-foreground text-center pt-2">
                        +{clients.length - 5} more clients
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usersData?.total || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Across all teams
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {clients.filter(c => c.isActive).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  of {clientsData?.total || 0} total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Media Buyers</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {users.filter(u => u.role === "media_buyer").length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Campaign executors
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activities.length}</div>
                <p className="text-xs text-muted-foreground">
                  Last 20 actions
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Team Activity Log
              </CardTitle>
              <CardDescription>
                Recent actions performed by team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : activities.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No activity recorded yet
                </p>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-4 p-3 border rounded-lg">
                      <Activity className="h-4 w-4 text-muted-foreground mt-1" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">
                          {activity.action}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {activity.entityType} {activity.entityId && `(${activity.entityId})`}
                        </p>
                        {activity.details && Object.keys(activity.details).length > 0 && (
                          <div className="text-xs text-muted-foreground">
                            {JSON.stringify(activity.details)}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Briefcase } from "lucide-react";

interface ProjectListProps {
  teamId: string;
}

export default function ProjectList({ teamId }: ProjectListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["projects", teamId],
    queryFn: () => backend.projects.list({ teamId }),
    enabled: !!teamId,
  });

  const projects = data?.projects || [];

  if (isLoading) {
    return <div>Loading projects...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Projects
            </CardTitle>
            <CardDescription>
              Organize your campaigns into client projects.
            </CardDescription>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <div className="text-center py-8">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No projects created yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map(project => (
              <div key={project.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{project.name}</h4>
                  <Badge variant={project.status === "active" ? "default" : "secondary"}>
                    {project.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                <div className="text-xs text-muted-foreground mt-2">
                  Client ID: {project.clientId || "N/A"}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

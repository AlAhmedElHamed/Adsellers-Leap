import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Briefcase } from "lucide-react";
import ProjectList from "../../components/projects/ProjectList";
import { useAuth } from "../../hooks/useAuth";

export default function Projects() {
  const { user } = useAuth();
  const teamId = user?.teamId;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <p className="text-muted-foreground">
          Organize your campaigns and resources by client projects.
        </p>
      </div>
      {teamId ? (
        <ProjectList teamId={teamId} />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              You need to be part of a team to view projects.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

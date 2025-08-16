import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Briefcase } from "lucide-react";
import ProjectList from "../../components/projects/ProjectList";

export default function Projects() {
  // Assuming a single team for now. In a real app, this would come from user context.
  const teamId = "demo-team-id";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <p className="text-muted-foreground">
          Organize your campaigns and resources by client projects.
        </p>
      </div>
      <ProjectList teamId={teamId} />
    </div>
  );
}

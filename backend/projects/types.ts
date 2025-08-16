export type ProjectStatus = "active" | "paused" | "completed" | "archived";

export interface Project {
  id: number;
  name: string;
  description?: string;
  teamId: string;
  clientId?: string;
  status: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

import { SQLDatabase } from "encore.dev/storage/sqldb";

// The projects database for organizing campaigns.
export const projectsDB = new SQLDatabase("projects", {
  migrations: "./migrations",
});

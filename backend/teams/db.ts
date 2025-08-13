import { SQLDatabase } from "encore.dev/storage/sqldb";

export const teamsDB = new SQLDatabase("teams", {
  migrations: "./migrations",
});

import { SQLDatabase } from "encore.dev/storage/sqldb";

// The system database for storing logs and diagnostic information.
export const systemDB = new SQLDatabase("system", {
  migrations: "./migrations",
});

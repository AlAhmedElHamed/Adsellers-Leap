import { SQLDatabase } from "encore.dev/storage/sqldb";

// The integrations database for managing connections to third-party platforms.
export const integrationsDB = new SQLDatabase("integrations", {
  migrations: "./migrations",
});

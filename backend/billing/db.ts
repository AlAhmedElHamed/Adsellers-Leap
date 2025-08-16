import { SQLDatabase } from "encore.dev/storage/sqldb";

// The billing database for managing subscriptions, invoices, and payments.
export const billingDB = new SQLDatabase("billing", {
  migrations: "./migrations",
});

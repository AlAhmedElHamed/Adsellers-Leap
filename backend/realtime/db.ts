import { SQLDatabase } from "encore.dev/storage/sqldb";

export const realtimeDB = SQLDatabase.named("campaigns");

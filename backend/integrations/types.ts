export type Platform = "google" | "facebook" | "tiktok" | "snapchat" | "linkedin";
export type ConnectionStatus = "connected" | "disconnected" | "error" | "expired";

export interface Connection {
  platform: Platform;
  status: ConnectionStatus;
  expiresAt?: Date;
  createdAt: Date;
}

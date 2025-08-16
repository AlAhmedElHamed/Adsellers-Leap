import { api } from "encore.dev/api";
import { integrationsDB } from "./db";
import { encrypt } from "./crypto";
import type { Platform } from "./types";

// Connects all platforms for development purposes.
// NOTE: This endpoint should be disabled or protected in production environments.
export const connectAllForDev = api<void, void>(
  { expose: true, method: "POST", path: "/integrations/dev/connect-all" },
  async () => {
    const userId = "demo-user-id";
    const platforms: Platform[] = ["google", "facebook", "tiktok", "snapchat", "linkedin"];
    const encryptedToken = encrypt("mock-dev-token");
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year expiry

    for (const platform of platforms) {
      await integrationsDB.exec`
        INSERT INTO connections (user_id, platform, status, access_token_encrypted, expires_at)
        VALUES (${userId}, ${platform}, 'connected', ${encryptedToken}, ${expiresAt})
        ON CONFLICT (user_id, platform) DO UPDATE SET
          status = 'connected',
          access_token_encrypted = ${encryptedToken},
          expires_at = ${expiresAt},
          updated_at = NOW()
      `;
    }
  }
);

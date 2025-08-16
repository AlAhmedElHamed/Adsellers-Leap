import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import type { Platform } from "./types";
import { integrationsDB } from "./db";

export interface GetOAuthURLRequest {
  platform: Platform;
  redirectUri: string;
}

export interface GetOAuthURLResponse {
  url: string;
}

// Gets the OAuth URL for a given platform to start the connection process.
export const getOAuthURL = api<GetOAuthURLRequest, GetOAuthURLResponse>(
  { expose: true, method: "POST", path: "/integrations/oauth/url" },
  async (req) => {
    // This is a placeholder implementation.
    // In a real application, you would construct the correct OAuth URL for each platform.
    let url = "";
    const state = "random-state-string"; // Should be a secure, random string
    
    switch (req.platform) {
      case "google":
        url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=...&redirect_uri=${req.redirectUri}&response_type=code&scope=...&state=${state}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=...&redirect_uri=${req.redirectUri}&state=${state}&scope=...`;
        break;
      // Add other platforms
      default:
        throw APIError.invalidArgument("Unsupported platform");
    }
    
    return { url };
  }
);

export interface OAuthCallbackRequest {
  platform: string;
  code: Query<string>;
  state: Query<string>;
}

// Handles the OAuth callback from the third-party platform.
export const oauthCallback = api<OAuthCallbackRequest, void>(
  { expose: true, method: "GET", path: "/integrations/oauth/callback/:platform" },
  async (req) => {
    const validPlatforms: Platform[] = ["google", "facebook", "tiktok", "snapchat", "linkedin"];
    if (!validPlatforms.includes(req.platform as Platform)) {
      throw APIError.invalidArgument("Unsupported platform");
    }
    const platform = req.platform as Platform;

    // This is a placeholder implementation.
    // 1. Verify the 'state' parameter to prevent CSRF attacks.
    // 2. Exchange the 'code' for an access token and refresh token.
    // 3. Encrypt and store the tokens in the database.
    // 4. Update the connection status to 'connected'.
    
    console.log(`Received OAuth callback for ${platform} with code ${req.code}`);
    
    // Example for storing a connection:
    // await integrationsDB.exec`
    //   INSERT INTO connections (user_id, platform, status, access_token_encrypted, refresh_token_encrypted, expires_at)
    //   VALUES ('demo-user-id', ${platform}, 'connected', 'encrypted_access_token', 'encrypted_refresh_token', 'expiration_date')
    //   ON CONFLICT (user_id, platform) DO UPDATE SET
    //     status = 'connected',
    //     access_token_encrypted = 'encrypted_access_token',
    //     refresh_token_encrypted = 'encrypted_refresh_token',
    //     expires_at = 'expiration_date',
    //     updated_at = NOW()
    // `;
  }
);

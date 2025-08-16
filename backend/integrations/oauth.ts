import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { secret } from "encore.dev/config";
import type { Platform } from "./types";
import { integrationsDB } from "./db";
import { encrypt } from "./crypto";
import * as crypto from "crypto";

// Secrets for Facebook OAuth App.
// TODO: Set these in the Leap UI under the Infrastructure tab.
const facebookAppId = secret("FacebookAppId");
const facebookAppSecret = secret("FacebookAppSecret");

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
    // In a real app, you would get the user ID from auth context.
    const userId = "demo-user-id";
    const state = crypto.randomBytes(16).toString("hex");

    await integrationsDB.exec`
      INSERT INTO oauth_states (state, user_id, platform, redirect_uri)
      VALUES (${state}, ${userId}, ${req.platform}, ${req.redirectUri})
    `;

    let url = "";
    const scopes = {
      google: "https://www.googleapis.com/auth/adwords",
      facebook: "ads_management,ads_read,read_insights,business_management",
      tiktok: "ads.read,ads.write",
      snapchat: "snapchat-marketing-api",
      linkedin: "r_ads,rw_ads"
    };

    switch (req.platform) {
      case "google":
        // TODO: Add Google OAuth client ID secret
        url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=...&redirect_uri=${encodeURIComponent(req.redirectUri)}&response_type=code&scope=${encodeURIComponent(scopes.google)}&state=${state}&access_type=offline&prompt=consent`;
        break;
      case "facebook":
        const fbAppId = facebookAppId();
        if (!fbAppId) {
          throw APIError.internal("Facebook App ID is not configured.");
        }
        url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${fbAppId}&redirect_uri=${encodeURIComponent(req.redirectUri)}&state=${state}&scope=${scopes.facebook}`;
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

    // 1. Verify state
    const oauthState = await integrationsDB.queryRow<{
      user_id: string;
      redirect_uri: string;
    }>`
      SELECT user_id, redirect_uri FROM oauth_states
      WHERE state = ${req.state} AND platform = ${platform} AND created_at > NOW() - INTERVAL '10 minutes'
    `;

    if (!oauthState) {
      throw APIError.invalidArgument("Invalid or expired OAuth state. Please try again.");
    }

    // Clean up state
    await integrationsDB.exec`DELETE FROM oauth_states WHERE state = ${req.state}`;

    const { user_id: userId, redirect_uri: redirectUri } = oauthState;

    // 2. Exchange code for token
    let accessToken = "";
    let refreshToken = "";
    let expiresAt: Date | null = null;

    switch (platform) {
      case "facebook":
        const fbAppId = facebookAppId();
        const fbAppSecret = facebookAppSecret();
        if (!fbAppId || !fbAppSecret) {
          throw APIError.internal("Facebook App credentials are not configured.");
        }

        const tokenUrl = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${fbAppId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${fbAppSecret}&code=${req.code}`;
        
        const tokenResponse = await fetch(tokenUrl);
        if (!tokenResponse.ok) {
          const errorData = await tokenResponse.json();
          console.error("Facebook token exchange error:", errorData);
          throw APIError.internal("Failed to exchange code for access token.");
        }
        
        const tokenData = await tokenResponse.json();
        const shortLivedToken = tokenData.access_token;
        
        // Exchange for a long-lived token
        const longLivedUrl = `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${fbAppId}&client_secret=${fbAppSecret}&fb_exchange_token=${shortLivedToken}`;
        const longLivedResponse = await fetch(longLivedUrl);
        if (!longLivedResponse.ok) {
          const errorData = await longLivedResponse.json();
          console.error("Facebook long-lived token exchange error:", errorData);
          throw APIError.internal("Failed to get long-lived access token.");
        }
        
        const longLivedData = await longLivedResponse.json();
        accessToken = longLivedData.access_token;
        // Facebook long-lived tokens expire in about 60 days and don't have refresh tokens in the same way.
        // The token needs to be refreshed periodically.
        expiresAt = new Date(Date.now() + (longLivedData.expires_in || 60 * 60 * 24 * 60) * 1000);
        break;
      
      case "google":
        // TODO: Implement Google token exchange
        console.log("Handling Google OAuth callback...");
        accessToken = "mock-google-access-token";
        refreshToken = "mock-google-refresh-token";
        expiresAt = new Date(Date.now() + 3600 * 1000);
        break;

      // ... other platforms
      default:
        throw APIError.invalidArgument("Unsupported platform for callback");
    }

    // 3. Encrypt and store tokens
    const encryptedAccessToken = encrypt(accessToken);
    const encryptedRefreshToken = refreshToken ? encrypt(refreshToken) : null;

    await integrationsDB.exec`
      INSERT INTO connections (user_id, platform, status, access_token_encrypted, refresh_token_encrypted, expires_at)
      VALUES (${userId}, ${platform}, 'connected', ${encryptedAccessToken}, ${encryptedRefreshToken}, ${expiresAt})
      ON CONFLICT (user_id, platform) DO UPDATE SET
        status = 'connected',
        access_token_encrypted = ${encryptedAccessToken},
        refresh_token_encrypted = ${encryptedRefreshToken},
        expires_at = ${expiresAt},
        updated_at = NOW()
    `;
  }
);

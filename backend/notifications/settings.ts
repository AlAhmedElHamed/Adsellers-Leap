import { api, APIError } from "encore.dev/api";
import { notificationsDB } from "./db";
import type { NotificationSettings } from "./types";

export interface GetSettingsRequest {
  userId?: string;
}

export interface UpdateSettingsRequest {
  userId?: string;
  budgetWarningPercentage?: number;
  budgetCriticalPercentage?: number;
  emailNotifications?: boolean;
  inAppNotifications?: boolean;
}

// Retrieves notification settings for a user.
export const getSettings = api<GetSettingsRequest, NotificationSettings>(
  { expose: true, method: "GET", path: "/notifications/settings" },
  async (req) => {
    const userId = req.userId || "default";
    
    let settings = await notificationsDB.queryRow<NotificationSettings>`
      SELECT id, user_id as "userId", budget_warning_percentage as "budgetWarningPercentage",
             budget_critical_percentage as "budgetCriticalPercentage", email_notifications as "emailNotifications",
             in_app_notifications as "inAppNotifications", created_at as "createdAt", updated_at as "updatedAt"
      FROM notification_settings
      WHERE user_id = ${userId}
    `;
    
    if (!settings) {
      // Create default settings
      settings = await notificationsDB.queryRow<NotificationSettings>`
        INSERT INTO notification_settings (user_id)
        VALUES (${userId})
        RETURNING id, user_id as "userId", budget_warning_percentage as "budgetWarningPercentage",
                  budget_critical_percentage as "budgetCriticalPercentage", email_notifications as "emailNotifications",
                  in_app_notifications as "inAppNotifications", created_at as "createdAt", updated_at as "updatedAt"
      `;
    }
    
    if (!settings) {
      throw APIError.internal("failed to create notification settings");
    }
    
    return settings;
  }
);

// Updates notification settings for a user.
export const updateSettings = api<UpdateSettingsRequest, NotificationSettings>(
  { expose: true, method: "PUT", path: "/notifications/settings" },
  async (req) => {
    const userId = req.userId || "default";
    
    if (req.budgetWarningPercentage !== undefined && (req.budgetWarningPercentage < 1 || req.budgetWarningPercentage > 100)) {
      throw APIError.invalidArgument("budget warning percentage must be between 1 and 100");
    }
    
    if (req.budgetCriticalPercentage !== undefined && (req.budgetCriticalPercentage < 1 || req.budgetCriticalPercentage > 100)) {
      throw APIError.invalidArgument("budget critical percentage must be between 1 and 100");
    }
    
    if (req.budgetWarningPercentage !== undefined && req.budgetCriticalPercentage !== undefined && 
        req.budgetWarningPercentage >= req.budgetCriticalPercentage) {
      throw APIError.invalidArgument("warning percentage must be less than critical percentage");
    }
    
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.budgetWarningPercentage !== undefined) {
      updates.push(`budget_warning_percentage = $${paramIndex}`);
      params.push(req.budgetWarningPercentage);
      paramIndex++;
    }
    
    if (req.budgetCriticalPercentage !== undefined) {
      updates.push(`budget_critical_percentage = $${paramIndex}`);
      params.push(req.budgetCriticalPercentage);
      paramIndex++;
    }
    
    if (req.emailNotifications !== undefined) {
      updates.push(`email_notifications = $${paramIndex}`);
      params.push(req.emailNotifications);
      paramIndex++;
    }
    
    if (req.inAppNotifications !== undefined) {
      updates.push(`in_app_notifications = $${paramIndex}`);
      params.push(req.inAppNotifications);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    // Ensure settings exist first
    await notificationsDB.exec`
      INSERT INTO notification_settings (user_id)
      VALUES (${userId})
      ON CONFLICT (user_id) DO NOTHING
    `;
    
    const settings = await notificationsDB.rawQueryRow<NotificationSettings>(
      `UPDATE notification_settings 
       SET ${updates.join(", ")}
       WHERE user_id = $${paramIndex}
       RETURNING id, user_id as "userId", budget_warning_percentage as "budgetWarningPercentage",
                 budget_critical_percentage as "budgetCriticalPercentage", email_notifications as "emailNotifications",
                 in_app_notifications as "inAppNotifications", created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, userId
    );
    
    if (!settings) {
      throw APIError.notFound("notification settings not found");
    }
    
    return settings;
  }
);

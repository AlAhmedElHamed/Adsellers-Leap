import { api } from "encore.dev/api";
import { campaignsDB } from "../campaigns/db";
import { notificationsDB } from "./db";
import type { Campaign } from "../campaigns/types";
import type { NotificationSettings } from "./types";

export interface BudgetCheckResponse {
  campaignsChecked: number;
  notificationsCreated: number;
}

// Checks all active campaigns for budget alerts and creates notifications.
export const checkBudgetAlerts = api<void, BudgetCheckResponse>(
  { expose: true, method: "POST", path: "/notifications/check-budget-alerts" },
  async () => {
    // Get all active campaigns
    const campaigns = await campaignsDB.queryAll<Campaign>`
      SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
             target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt"
      FROM campaigns 
      WHERE status = 'active'
    `;
    
    let notificationsCreated = 0;
    
    for (const campaign of campaigns) {
      const spentPercentage = (campaign.spent / campaign.budget) * 100;
      
      // Get notification settings (using default user for now)
      let settings = await notificationsDB.queryRow<NotificationSettings>`
        SELECT id, user_id as "userId", budget_warning_percentage as "budgetWarningPercentage",
               budget_critical_percentage as "budgetCriticalPercentage", email_notifications as "emailNotifications",
               in_app_notifications as "inAppNotifications", created_at as "createdAt", updated_at as "updatedAt"
        FROM notification_settings
        WHERE user_id = 'default'
      `;
      
      if (!settings) {
        // Create default settings
        settings = await notificationsDB.queryRow<NotificationSettings>`
          INSERT INTO notification_settings (user_id)
          VALUES ('default')
          RETURNING id, user_id as "userId", budget_warning_percentage as "budgetWarningPercentage",
                    budget_critical_percentage as "budgetCriticalPercentage", email_notifications as "emailNotifications",
                    in_app_notifications as "inAppNotifications", created_at as "createdAt", updated_at as "updatedAt"
        `;
      }
      
      if (!settings) continue;
      
      // Check if we should create notifications
      let notificationType: string | null = null;
      let severity: string = "info";
      let title: string = "";
      let message: string = "";
      
      if (spentPercentage >= 100) {
        notificationType = "budget_exceeded";
        severity = "critical";
        title = "Budget Exceeded";
        message = `Campaign "${campaign.name}" has exceeded its budget of $${campaign.budget.toFixed(2)}. Current spend: $${campaign.spent.toFixed(2)} (${spentPercentage.toFixed(1)}%)`;
      } else if (spentPercentage >= settings.budgetCriticalPercentage) {
        notificationType = "budget_critical";
        severity = "critical";
        title = "Critical Budget Alert";
        message = `Campaign "${campaign.name}" is approaching its budget limit. Spent: $${campaign.spent.toFixed(2)} of $${campaign.budget.toFixed(2)} (${spentPercentage.toFixed(1)}%)`;
      } else if (spentPercentage >= settings.budgetWarningPercentage) {
        notificationType = "budget_warning";
        severity = "warning";
        title = "Budget Warning";
        message = `Campaign "${campaign.name}" has reached ${spentPercentage.toFixed(1)}% of its budget. Spent: $${campaign.spent.toFixed(2)} of $${campaign.budget.toFixed(2)}`;
      }
      
      if (notificationType && settings.inAppNotifications) {
        // Check if we already have a recent notification of this type for this campaign
        const existingNotification = await notificationsDB.queryRow<{ id: number }>`
          SELECT id FROM notifications
          WHERE campaign_id = ${campaign.id} 
            AND type = ${notificationType}
            AND created_at > NOW() - INTERVAL '1 hour'
        `;
        
        if (!existingNotification) {
          await notificationsDB.exec`
            INSERT INTO notifications (user_id, campaign_id, type, title, message, severity)
            VALUES ('default', ${campaign.id}, ${notificationType}, ${title}, ${message}, ${severity})
          `;
          notificationsCreated++;
        }
      }
    }
    
    return {
      campaignsChecked: campaigns.length,
      notificationsCreated
    };
  }
);

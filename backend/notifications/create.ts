import { api } from "encore.dev/api";
import { notificationsDB } from "./db";
import type { Notification, NotificationType, NotificationSeverity } from "./types";

export interface CreateNotificationRequest {
  userId?: string;
  campaignId: number;
  type: NotificationType;
  title: string;
  message: string;
  severity: NotificationSeverity;
}

// Creates a new notification.
export const create = api<CreateNotificationRequest, Notification>(
  { expose: true, method: "POST", path: "/notifications" },
  async (req) => {
    const userId = req.userId || "default";
    
    const notification = await notificationsDB.queryRow<Notification>`
      INSERT INTO notifications (user_id, campaign_id, type, title, message, severity)
      VALUES (${userId}, ${req.campaignId}, ${req.type}, ${req.title}, ${req.message}, ${req.severity})
      RETURNING id, user_id as "userId", campaign_id as "campaignId", type, title, message, 
                severity, read, created_at as "createdAt"
    `;
    
    if (!notification) {
      throw new Error("Failed to create notification");
    }
    
    return notification;
  }
);

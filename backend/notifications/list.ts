import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { notificationsDB } from "./db";
import type { Notification } from "./types";

export interface ListNotificationsRequest {
  userId?: Query<string>;
  unreadOnly?: Query<boolean>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListNotificationsResponse {
  notifications: Notification[];
  total: number;
  unreadCount: number;
}

// Retrieves notifications for a user.
export const list = api<ListNotificationsRequest, ListNotificationsResponse>(
  { expose: true, method: "GET", path: "/notifications" },
  async (req) => {
    const userId = req.userId || "default";
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "WHERE user_id = $1";
    const params: any[] = [userId];
    let paramIndex = 2;
    
    if (req.unreadOnly) {
      whereClause += ` AND read = false`;
    }
    
    const notifications = await notificationsDB.rawQueryAll<Notification>(
      `SELECT id, user_id as "userId", campaign_id as "campaignId", type, title, message, 
              severity, read, created_at as "createdAt"
       FROM notifications ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await notificationsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM notifications ${whereClause}`,
      ...params
    );
    
    const unreadResult = await notificationsDB.queryRow<{ count: number }>`
      SELECT COUNT(*) as count FROM notifications 
      WHERE user_id = ${userId} AND read = false
    `;
    
    return {
      notifications,
      total: totalResult?.count || 0,
      unreadCount: unreadResult?.count || 0
    };
  }
);

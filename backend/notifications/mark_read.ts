import { api, APIError } from "encore.dev/api";
import { notificationsDB } from "./db";

export interface MarkReadRequest {
  id: number;
  userId?: string;
}

export interface MarkAllReadRequest {
  userId?: string;
}

// Marks a notification as read.
export const markRead = api<MarkReadRequest, void>(
  { expose: true, method: "PUT", path: "/notifications/:id/read" },
  async (req) => {
    const userId = req.userId || "default";
    
    const result = await notificationsDB.queryRow<{ count: number }>`
      UPDATE notifications 
      SET read = true
      WHERE id = ${req.id} AND user_id = ${userId}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("notification not found");
    }
  }
);

// Marks all notifications as read for a user.
export const markAllRead = api<MarkAllReadRequest, void>(
  { expose: true, method: "PUT", path: "/notifications/read-all" },
  async (req) => {
    const userId = req.userId || "default";
    
    await notificationsDB.exec`
      UPDATE notifications 
      SET read = true
      WHERE user_id = ${userId} AND read = false
    `;
  }
);

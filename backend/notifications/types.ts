export type NotificationType = "budget_warning" | "budget_critical" | "budget_exceeded" | "campaign_completed";
export type NotificationSeverity = "info" | "warning" | "critical";

export interface NotificationSettings {
  id: number;
  userId: string;
  budgetWarningPercentage: number;
  budgetCriticalPercentage: number;
  emailNotifications: boolean;
  inAppNotifications: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: number;
  userId: string;
  campaignId: number;
  type: NotificationType;
  title: string;
  message: string;
  severity: NotificationSeverity;
  read: boolean;
  createdAt: Date;
}

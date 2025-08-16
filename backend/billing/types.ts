export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "unpaid";
export type InvoiceStatus = "draft" | "open" | "paid" | "uncollectible" | "void";

export interface Subscription {
  id: string;
  teamId: string;
  stripeSubscriptionId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Invoice {
  id: string;
  teamId: string;
  status: InvoiceStatus;
  amount: number;
  currency: string;
  periodStart: Date;
  periodEnd: Date;
  invoiceUrl: string;
  createdAt: Date;
}

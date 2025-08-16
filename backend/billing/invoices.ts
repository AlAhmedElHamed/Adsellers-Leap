import { api } from "encore.dev/api";
import { billingDB } from "./db";
import type { Invoice } from "./types";

export interface ListInvoicesRequest {
  teamId: string;
  limit?: number;
  offset?: number;
}

export interface ListInvoicesResponse {
  invoices: Invoice[];
  total: number;
}

// Lists invoices for a team.
export const listInvoices = api<ListInvoicesRequest, ListInvoicesResponse>(
  { expose: true, method: "GET", path: "/billing/invoices/:teamId" },
  async (req) => {
    // This is a placeholder implementation.
    // In a real application, you would fetch this data from Stripe.
    const invoices: Invoice[] = [
      {
        id: "in_1",
        teamId: req.teamId,
        status: "paid",
        amount: 9900,
        currency: "usd",
        periodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        periodEnd: new Date(),
        invoiceUrl: "https://example.com/invoice/1",
        createdAt: new Date(),
      },
    ];
    
    return {
      invoices,
      total: invoices.length,
    };
  }
);

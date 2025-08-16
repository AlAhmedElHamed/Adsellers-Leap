import { api } from "encore.dev/api";
import { stripe } from "./stripe";
import { billingDB } from "./db";
import type { Subscription } from "./types";

export interface CreateCheckoutSessionRequest {
  teamId: string;
  planId: string; // e.g., price_12345
  successUrl: string;
  cancelUrl: string;
}

export interface CreateCheckoutSessionResponse {
  sessionId: string;
}

// Creates a Stripe Checkout session for a new subscription.
export const createCheckoutSession = api<CreateCheckoutSessionRequest, CreateCheckoutSessionResponse>(
  { expose: true, method: "POST", path: "/billing/checkout-session" },
  async (req) => {
    // Get or create a Stripe customer for the team
    let customer = await billingDB.queryRow<{ stripe_customer_id: string }>`
      SELECT stripe_customer_id FROM customers WHERE team_id = ${req.teamId}
    `;
    
    let customerId: string;
    if (!customer) {
      const newCustomer = await stripe.customers.create({
        metadata: { teamId: req.teamId },
      });
      await billingDB.exec`
        INSERT INTO customers (team_id, stripe_customer_id)
        VALUES (${req.teamId}, ${newCustomer.id})
      `;
      customerId = newCustomer.id;
    } else {
      customerId = customer.stripe_customer_id;
    }
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      customer: customerId,
      line_items: [{
        price: req.planId,
        quantity: 1,
      }],
      success_url: req.successUrl,
      cancel_url: req.cancelUrl,
    });
    
    if (!session.id) {
      throw new Error("Failed to create Stripe Checkout session");
    }
    
    return { sessionId: session.id };
  }
);

export interface CreatePortalSessionRequest {
  teamId: string;
  returnUrl: string;
}

export interface CreatePortalSessionResponse {
  url: string;
}

// Creates a Stripe Customer Portal session for managing subscriptions.
export const createPortalSession = api<CreatePortalSessionRequest, CreatePortalSessionResponse>(
  { expose: true, method: "POST", path: "/billing/portal-session" },
  async (req) => {
    const customer = await billingDB.queryRow<{ stripe_customer_id: string }>`
      SELECT stripe_customer_id FROM customers WHERE team_id = ${req.teamId}
    `;
    
    if (!customer) {
      throw new Error("Customer not found");
    }
    
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customer.stripe_customer_id,
      return_url: req.returnUrl,
    });
    
    return { url: portalSession.url };
  }
);

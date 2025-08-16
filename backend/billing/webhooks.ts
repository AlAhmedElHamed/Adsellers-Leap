import { api } from "encore.dev/api";
import { Header } from "encore.dev/api";
import { stripe } from "./stripe";
import { billingDB } from "./db";
import { secret } from "encore.dev/config";
import type Stripe from "stripe";

const stripeWebhookSecret = secret("StripeWebhookSecret");

interface StripeWebhookRequest {
  body: any;
  stripeSignature: Header<"Stripe-Signature">;
}

// Handles incoming webhooks from Stripe to keep subscription data in sync.
export const stripeWebhook = api<StripeWebhookRequest, { received: boolean }>(
  { expose: true, method: "POST", path: "/billing/stripe-webhook" },
  async (req) => {
    let event: Stripe.Event;
    
    try {
      event = stripe.webhooks.constructEvent(
        JSON.stringify(req.body),
        req.stripeSignature,
        stripeWebhookSecret()
      );
    } catch (err) {
      console.error("Webhook signature verification failed.", err);
      throw new Error("Webhook signature verification failed");
    }
    
    // Handle the event
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        const subscription = event.data.object as Stripe.Subscription;
        await syncSubscription(subscription);
        break;
      
      // Add other event types to handle as needed
      // e.g., invoice.payment_succeeded, invoice.payment_failed
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
    
    return { received: true };
  }
);

async function syncSubscription(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
  
  const customer = await billingDB.queryRow<{ team_id: string }>`
    SELECT team_id FROM customers WHERE stripe_customer_id = ${customerId}
  `;
  
  if (!customer) {
    console.error(`Customer with Stripe ID ${customerId} not found.`);
    return;
  }
  
  const teamId = customer.team_id;
  const planId = subscription.items.data[0]?.price.id;
  
  if (!planId) {
    console.error(`Subscription ${subscription.id} has no plan.`);
    return;
  }
  
  await billingDB.exec`
    INSERT INTO subscriptions (id, team_id, stripe_subscription_id, plan_id, status, current_period_start, current_period_end, cancel_at_period_end)
    VALUES (${subscription.id}, ${teamId}, ${subscription.id}, ${planId}, ${subscription.status}, 
            ${new Date(subscription.current_period_start * 1000)}, 
            ${new Date(subscription.current_period_end * 1000)}, 
            ${subscription.cancel_at_period_end})
    ON CONFLICT (id) DO UPDATE SET
      status = EXCLUDED.status,
      plan_id = EXCLUDED.plan_id,
      current_period_start = EXCLUDED.current_period_start,
      current_period_end = EXCLUDED.current_period_end,
      cancel_at_period_end = EXCLUDED.cancel_at_period_end,
      updated_at = NOW()
  `;
}

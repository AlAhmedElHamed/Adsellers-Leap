import { secret } from "encore.dev/config";
import Stripe from "stripe";

// Secret for your Stripe API key.
// TODO: Set this in the Leap UI under the Infrastructure tab.
const stripeSecretKey = secret("StripeSecretKey");

// Initialize the Stripe client.
export const stripe = new Stripe(stripeSecretKey(), {
  apiVersion: "2024-04-10",
  typescript: true,
});

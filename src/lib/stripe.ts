import Stripe from "stripe";

const globalForStripe = globalThis as unknown as {
  stripeClient?: Stripe;
};

export function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY || "";
  return Boolean(key && !key.includes("replace_with"));
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes("replace_with")) {
    throw new Error("STRIPE_SECRET_KEY is not configured in environment variables.");
  }
  if (!globalForStripe.stripeClient) {
    globalForStripe.stripeClient = new Stripe(key);
  }
  return globalForStripe.stripeClient;
}

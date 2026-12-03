import Stripe from 'stripe';

// Uses the API version this SDK release is pinned to.
export const stripe = new Stripe(process.env.STRIPE_API_KEY!, {
  typescript: true,
});

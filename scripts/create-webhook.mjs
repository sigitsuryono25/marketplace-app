import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
const webhookUrl = process.env.WEBHOOK_URL;

if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY in environment.");
  process.exit(1);
}

if (!webhookUrl) {
  console.error(
    "Usage: WEBHOOK_URL=https://your-app.vercel.app/api/stripe/webhook node --env-file=.env.local scripts/create-webhook.mjs"
  );
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const endpoint = await stripe.webhookEndpoints.create({
  url: webhookUrl,
  connect: true,
  enabled_events: ["checkout.session.completed", "account.updated"],
});

console.log("Webhook created:", endpoint.id);
console.log("Signing secret (add as STRIPE_WEBHOOK_SECRET):", endpoint.secret);

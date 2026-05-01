import { Router } from "express";
import { getStripeClient } from "../stripeClient";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

const CREDIT_PACKAGES: Record<string, number> = {
  starter: 25,
  pro: 100,
  elite: 500,
};

const CREDIT_PRICES: Record<string, number> = {
  starter: 299,   // $2.99
  pro: 799,       // $7.99
  elite: 2499,    // $24.99
};

const PACKAGE_NAMES: Record<string, string> = {
  starter: "STARTER_PACK — 25 Credits",
  pro: "PRO_PACK — 100 Credits",
  elite: "ELITE_PACK — 500 Credits",
};

// Ensure used_sessions table exists
async function ensureTable() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS stripe_used_sessions (
      session_id TEXT PRIMARY KEY,
      credits INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

ensureTable().catch(console.error);

// POST /api/stripe/checkout — create a checkout session
router.post("/stripe/checkout", async (req, res) => {
  const { packageId } = req.body as { packageId: string };

  if (!CREDIT_PACKAGES[packageId]) {
    return res.status(400).json({ error: "Invalid package" });
  }

  const stripe = getStripeClient();
  const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(",")[0]}`;

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: CREDIT_PRICES[packageId],
          product_data: {
            name: PACKAGE_NAMES[packageId],
            description: `${CREDIT_PACKAGES[packageId]} analyses for SCREEN::QA`,
          },
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${baseUrl}/buy-credits?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/buy-credits?cancelled=1`,
    metadata: {
      packageId,
      credits: String(CREDIT_PACKAGES[packageId]),
    },
  });

  res.json({ url: session.url });
});

// GET /api/stripe/verify-session — verify payment and return credits
router.get("/stripe/verify-session", async (req, res) => {
  const { session_id } = req.query as { session_id: string };

  if (!session_id) {
    return res.status(400).json({ error: "Missing session_id" });
  }

  // Check if session was already used
  const existing = await db.execute(
    sql`SELECT credits FROM stripe_used_sessions WHERE session_id = ${session_id}`
  );
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: "Session already used" });
  }

  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.retrieve(session_id);

  if (session.payment_status !== "paid") {
    return res.status(402).json({ error: "Payment not completed" });
  }

  const credits = parseInt(session.metadata?.credits ?? "0", 10);
  if (!credits) {
    return res.status(400).json({ error: "No credit metadata on session" });
  }

  // Mark session as used
  await db.execute(
    sql`INSERT INTO stripe_used_sessions (session_id, credits) VALUES (${session_id}, ${credits})`
  );

  res.json({ credits, packageId: session.metadata?.packageId });
});

export default router;

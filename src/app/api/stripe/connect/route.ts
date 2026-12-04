import { NextRequest, NextResponse } from "next/server";
import { getAppOrigin, stripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid seller email is required" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    const { data: existing } = await supabase
      .from("seller_accounts")
      .select("*")
      .ilike("email", email)
      .maybeSingle();

    let stripeAccountId = existing?.stripe_account_id;

    if (!stripeAccountId) {
      const account = await stripe.v2.core.accounts.create({
        contact_email: email,
        display_name: email,
        identity: { country: "us" },
        dashboard: "express",
        defaults: {
          responsibilities: {
            fees_collector: "stripe",
            losses_collector: "stripe",
          },
        },
        configuration: {
          merchant: {
            capabilities: {
              card_payments: { requested: true },
            },
          },
        },
      });
      stripeAccountId = account.id;

      const { error: insertError } = await supabase
        .from("seller_accounts")
        .insert({
          email,
          stripe_account_id: stripeAccountId,
          charges_enabled: false,
          payouts_enabled: false,
          details_submitted: false,
        });

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );
      }
    }

    const origin = getAppOrigin(request);
    const accountLink = await stripe.v2.core.accountLinks.create({
      account: stripeAccountId,
      use_case: {
        type: "account_onboarding",
        account_onboarding: {
          refresh_url: `${origin}/connect?email=${encodeURIComponent(email)}&refresh=1`,
          return_url: `${origin}/connect?email=${encodeURIComponent(email)}&account_id=${encodeURIComponent(stripeAccountId)}`,
        },
      },
    });

    return NextResponse.json({
      url: accountLink.url,
      accountId: stripeAccountId,
    });
  } catch (err) {
    console.error("POST /api/stripe/connect error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to start Stripe Connect onboarding",
      },
      { status: 500 }
    );
  }
}

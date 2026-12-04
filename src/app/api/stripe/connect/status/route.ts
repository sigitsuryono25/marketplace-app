import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();
    const accountIdParam = searchParams.get("account_id")?.trim();

    if (!email && !accountIdParam) {
      return NextResponse.json(
        { error: "email or account_id is required" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    let query = supabase.from("seller_accounts").select("*");
    if (accountIdParam) {
      query = query.eq("stripe_account_id", accountIdParam);
    } else if (email) {
      query = query.ilike("email", email);
    }

    const { data: sellerAccount, error } = await query.maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!sellerAccount) {
      return NextResponse.json({ account: null });
    }

    // Sync latest status from Stripe
    const stripeAccount = await stripe.accounts.retrieve(
      sellerAccount.stripe_account_id
    );

    const { data: updated, error: updateError } = await supabase
      .from("seller_accounts")
      .update({
        charges_enabled: Boolean(stripeAccount.charges_enabled),
        payouts_enabled: Boolean(stripeAccount.payouts_enabled),
        details_submitted: Boolean(stripeAccount.details_submitted),
      })
      .eq("id", sellerAccount.id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json({ account: sellerAccount });
    }

    return NextResponse.json({ account: updated });
  } catch (err) {
    console.error("GET /api/stripe/connect/status error:", err);
    return NextResponse.json(
      { error: "Failed to check Stripe Connect status" },
      { status: 500 }
    );
  }
}

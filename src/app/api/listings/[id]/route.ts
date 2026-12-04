import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getServerSupabase();

    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      );
    }

    const { data: sellerAccount } = await supabase
      .from("seller_accounts")
      .select("charges_enabled")
      .ilike("email", data.seller_email)
      .maybeSingle();

    return NextResponse.json({
      listing: {
        ...data,
        seller_onboarded: Boolean(sellerAccount?.charges_enabled),
      },
    });
  } catch (err) {
    console.error("GET /api/listings/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch listing" },
      { status: 500 }
    );
  }
}

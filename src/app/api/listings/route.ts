import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q");

    const supabase = getServerSupabase();
    let query = supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });

    if (category && category !== "all") {
      query = query.ilike("category", category);
    }

    if (q && q.trim()) {
      const term = q.trim();
      query = query.or(
        `title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const listings = data ?? [];

    // Fetch onboarded seller emails so UI knows which listings support Buy Now
    const { data: onboardedSellers } = await supabase
      .from("seller_accounts")
      .select("email")
      .eq("charges_enabled", true);

    const onboardedSet = new Set(
      (onboardedSellers ?? []).map((s) => s.email.toLowerCase())
    );

    const enriched = listings.map((item) => ({
      ...item,
      seller_onboarded: onboardedSet.has(
        (item.seller_email || "").toLowerCase()
      ),
    }));

    return NextResponse.json({ listings: enriched });
  } catch (err) {
    console.error("GET /api/listings error:", err);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      price,
      category,
      seller_email,
      image_url,
      location,
    } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { error: "Valid price is required" },
        { status: 400 }
      );
    }

    if (!category || typeof category !== "string") {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    if (
      !seller_email ||
      typeof seller_email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(seller_email.trim())
    ) {
      return NextResponse.json(
        { error: "Valid seller email is required" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from("listings")
      .insert({
        title: title.trim(),
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : null,
        price: numericPrice,
        category: category.trim(),
        seller_email: seller_email.trim(),
        image_url: image_url || null,
        location:
          typeof location === "string" && location.trim()
            ? location.trim()
            : "Palo Alto, CA",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: sellerAccount } = await supabase
      .from("seller_accounts")
      .select("charges_enabled")
      .ilike("email", data.seller_email)
      .maybeSingle();

    return NextResponse.json(
      {
        listing: {
          ...data,
          seller_onboarded: Boolean(sellerAccount?.charges_enabled),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/listings error:", err);
    return NextResponse.json(
      { error: "Failed to create listing" },
      { status: 500 }
    );
  }
}

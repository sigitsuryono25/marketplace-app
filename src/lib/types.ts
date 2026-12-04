export interface Listing {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  seller_email: string;
  image_url: string | null;
  location: string;
  is_sold?: boolean;
  seller_onboarded?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  listing_id: string;
  buyer_email: string;
  seller_email: string;
  message: string;
  created_at: string;
}

export interface SellerAccount {
  id: string;
  email: string;
  stripe_account_id: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  details_submitted: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  listing_id: string;
  buyer_email: string | null;
  seller_email: string;
  amount_cents: number;
  platform_fee_cents: number;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  stripe_account_id: string | null;
  status: string;
  created_at: string;
}

export interface CategoryInfo {
  slug: string;
  name: string;
  icon: string;
}

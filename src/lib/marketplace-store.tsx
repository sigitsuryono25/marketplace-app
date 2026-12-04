"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Listing, Message } from "./types";

export interface NewListingInput {
  title: string;
  description: string;
  price: number;
  category: string;
  seller_email: string;
  image_url: string | null;
  location: string;
}

export interface NewMessageInput {
  listing_id: string;
  buyer_email: string;
  seller_email: string;
  message: string;
}

interface MarketplaceContextValue {
  listings: Listing[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  isHydrated: boolean;
  listingsError: string | null;
  refreshListings: () => Promise<void>;
  addListing: (input: NewListingInput) => Promise<Listing>;
  getListingById: (id: string) => Listing | undefined;
  addMessage: (input: NewMessageInput) => Promise<Message>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  const refreshListings = useCallback(async () => {
    try {
      const res = await fetch("/api/listings", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load listings");
      }
      setListingsError(null);
      setListings(Array.isArray(data.listings) ? data.listings : []);
    } catch (err) {
      setListingsError(
        err instanceof Error ? err.message : "Failed to load listings"
      );
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/listings", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load listings");
        }
        if (active) {
          setListingsError(null);
          setListings(Array.isArray(data.listings) ? data.listings : []);
        }
      })
      .catch((err) => {
        if (active) {
          setListingsError(
            err instanceof Error ? err.message : "Failed to load listings"
          );
        }
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const addListing = useCallback(
    async (input: NewListingInput): Promise<Listing> => {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok || !data.listing) {
        throw new Error(data.error || "Failed to create listing");
      }

      const created = data.listing as Listing;
      setListings((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const getListingById = useCallback(
    (id: string) => listings.find((item) => item.id === id),
    [listings]
  );

  const addMessage = useCallback(
    async (input: NewMessageInput): Promise<Message> => {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok || !data.message) {
        throw new Error(data.error || "Failed to send message");
      }
      return data.message as Message;
    },
    []
  );

  return (
    <MarketplaceContext.Provider
      value={{
        listings,
        searchQuery,
        setSearchQuery,
        selectedLocation,
        setSelectedLocation,
        isHydrated,
        listingsError,
        refreshListings,
        addListing,
        getListingById,
        addMessage,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used within MarketplaceProvider");
  }
  return ctx;
}

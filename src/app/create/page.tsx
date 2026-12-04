import Link from "next/link";
import { ArrowLeft, Car, Home, ShoppingBag } from "lucide-react";

const LISTING_TYPES = [
  {
    title: "Item for sale",
    description: "Create a single listing for one or more items to sell.",
    href: "/create/item",
    icon: ShoppingBag,
    badgeBg: "bg-[#e7f3ff]",
    badgeText: "text-[#1877f2]",
  },
  {
    title: "Vehicle for sale",
    description: "Sell a car, truck or other type of vehicle.",
    href: "/create/item?category=Vehicles",
    icon: Car,
    badgeBg: "bg-[#e6f4ea]",
    badgeText: "text-[#1e8e3e]",
  },
  {
    title: "Home for sale or rent",
    description: "List a house or apartment for sale or rent.",
    href: "/create/item?category=Property%20Rentals",
    icon: Home,
    badgeBg: "bg-[#fef3c7]",
    badgeText: "text-[#d97706]",
  },
];

export default function CreateListingTypePage() {
  return (
    <div className="flex-1 bg-[#f0f2f5] py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#65676b] hover:text-[#050505] mb-5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="bg-white rounded-xl border border-[#dadde1] shadow-sm p-6 sm:p-8">
          <h1 className="text-[24px] font-bold text-[#050505]">
            Choose listing type
          </h1>
          <p className="text-[15px] text-[#65676b] mt-1">
            Select what you&apos;d like to list on Marketplace.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            {LISTING_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex flex-col items-center text-center p-6 rounded-xl border border-[#dadde1] bg-white hover:border-[#1877f2] hover:shadow-md transition-all"
                >
                  <div
                    className={`h-14 w-14 rounded-full ${item.badgeBg} ${item.badgeText} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <h2 className="text-[16px] font-bold text-[#050505]">
                    {item.title}
                  </h2>
                  <p className="text-[13px] text-[#65676b] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

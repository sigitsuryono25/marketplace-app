import { CategoryInfo } from "./types";

export const CATEGORIES: CategoryInfo[] = [
  { slug: "vehicles", name: "Vehicles", icon: "Car" },
  { slug: "property-rentals", name: "Property Rentals", icon: "Home" },
  { slug: "apparel", name: "Apparel", icon: "Shirt" },
  { slug: "classifieds", name: "Classifieds", icon: "Tag" },
  { slug: "electronics", name: "Electronics", icon: "Laptop" },
  { slug: "entertainment", name: "Entertainment", icon: "Gamepad2" },
  { slug: "family", name: "Family", icon: "Heart" },
  { slug: "free-stuff", name: "Free Stuff", icon: "Gift" },
  { slug: "garden-outdoor", name: "Garden & Outdoor", icon: "Trees" },
  { slug: "hobbies", name: "Hobbies", icon: "Palette" },
  { slug: "home-goods", name: "Home Goods", icon: "Sofa" },
  { slug: "home-improvement", name: "Home Improvement", icon: "Hammer" },
  { slug: "home-sales", name: "Home Sales", icon: "Building2" },
  { slug: "musical-instruments", name: "Musical Instruments", icon: "Music" },
  { slug: "office-supplies", name: "Office Supplies", icon: "Briefcase" },
  { slug: "pet-supplies", name: "Pet Supplies", icon: "PawPrint" },
  { slug: "sporting-goods", name: "Sporting Goods", icon: "Bike" },
  { slug: "toys-games", name: "Toys & Games", icon: "Puzzle" },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug.toLowerCase());
}

export function getCategorySlug(name: string): string {
  const found = CATEGORIES.find(
    (c) =>
      c.name.toLowerCase() === name.toLowerCase() ||
      c.slug.toLowerCase() === name.toLowerCase()
  );
  if (found) return found.slug;
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

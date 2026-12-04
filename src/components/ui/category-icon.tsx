import {
  Bike,
  Briefcase,
  Building2,
  Car,
  Gamepad2,
  Gift,
  Hammer,
  Heart,
  Home,
  Laptop,
  Music,
  Palette,
  PawPrint,
  Puzzle,
  Shirt,
  Sofa,
  Tag,
  Trees,
} from "lucide-react";

const ICON_MAP = {
  Car,
  Home,
  Shirt,
  Tag,
  Laptop,
  Gamepad2,
  Heart,
  Gift,
  Trees,
  Palette,
  Sofa,
  Hammer,
  Building2,
  Music,
  Briefcase,
  PawPrint,
  Bike,
  Puzzle,
} as const;

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent =
    ICON_MAP[name as keyof typeof ICON_MAP] ?? Tag;
  return <IconComponent className={className} />;
}

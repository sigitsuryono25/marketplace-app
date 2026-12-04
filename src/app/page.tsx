import { Sidebar } from "@/components/layout/sidebar";
import { ItemGrid } from "@/components/marketplace/item-grid";

export default function HomePage() {
  return (
    <div className="flex-1 flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <ItemGrid />
      </main>
    </div>
  );
}

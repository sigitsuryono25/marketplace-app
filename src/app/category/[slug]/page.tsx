import { Sidebar } from "@/components/layout/sidebar";
import { ItemGrid } from "@/components/marketplace/item-grid";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex-1 flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <ItemGrid categorySlug={slug} />
      </main>
    </div>
  );
}

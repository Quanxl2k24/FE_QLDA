import { Suspense } from "react";
import {
  HeroBanner,
  MooncakesCatalog,
  SplitFeatureSection,
  getCategories,
  getMooncakes,
} from "@/features/mooncakes";
import { Skeleton } from "@/components/ui/skeleton";

export default async function HomePage() {
  const [mooncakes, categories] = await Promise.all([
    getMooncakes(),
    getCategories(),
  ]);

  return (
    <div className="flex flex-col w-full">
      <HeroBanner />

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1200px] px-6 py-20 lg:px-12">
            <Skeleton className="h-10 w-48 mb-8" />
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="aspect-square w-full" />
              ))}
            </div>
          </div>
        }
      >
        <MooncakesCatalog
          initialData={mooncakes}
          initialCategories={categories}
        />
      </Suspense>

      <SplitFeatureSection bgVariant="sage" />
    </div>
  );
}

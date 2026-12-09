import { notFound } from "next/navigation";
import { getProductDetail, ProductDetailView } from "@/features/mooncakes";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductDetail(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}

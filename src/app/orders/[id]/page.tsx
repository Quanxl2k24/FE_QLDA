import { Suspense } from "react";
import { OrderDetailView } from "@/features/orders";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={null}>
      <OrderDetailView idOrCode={id} />
    </Suspense>
  );
}

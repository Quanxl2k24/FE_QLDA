import { Suspense } from "react";
import { OrderDetailView } from "@/features/orders";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailView idOrCode={id} />;
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense fallback={null}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}

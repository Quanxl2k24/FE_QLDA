import { Suspense } from "react";
import { PaymentGatewayView } from "@/features/orders";

export default function PaymentGatewayPage() {
  return (
    <Suspense fallback={null}>
      <PaymentGatewayView />
    </Suspense>
  );
}

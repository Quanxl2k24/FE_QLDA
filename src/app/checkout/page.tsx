import { Suspense } from "react";
import { CheckoutView } from "@/features/orders";

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutView />
    </Suspense>
  );
}

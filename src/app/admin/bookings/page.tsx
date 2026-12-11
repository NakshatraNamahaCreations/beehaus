import { Suspense } from "react";
import { Bookings } from "@/components/admin/Bookings";

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={null}>
      <Bookings />
    </Suspense>
  );
}

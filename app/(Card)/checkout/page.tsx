import { redirect } from "next/navigation";

// The order summary now lives at the delivery checkout (/Checkout).
export default function LegacyCheckoutRedirect() {
  redirect("/Checkout");
}

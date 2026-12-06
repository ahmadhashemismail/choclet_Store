import type { checkout } from "@/lib/types/checkout";

export async function GetDeliverycheckout(): Promise<checkout[]> {
  const res = await fetch("/api/Supabase/userCheckout", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error || "Failed to fetch checkout records");
  return data;
}

export async function AddDeliverycheckout(
  newDelivery: Pick<checkout, "user_Name" | "phone_Number">,
): Promise<checkout[]> {
  const res = await fetch("/api/Supabase/userCheckout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newDelivery),
  });

  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error || "Failed to add checkout to  delevary record");
  return data;
}

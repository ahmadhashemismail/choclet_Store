import type { checkout } from "@/lib/types/checkout";

export async function GetDelivarycheckoutbyid(id:number ): Promise<checkout[]> {
  const res = await fetch(`/api/Supabase/Delivery/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch checkout records");
  return data;
}
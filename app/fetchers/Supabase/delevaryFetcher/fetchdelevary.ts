
export async function GetDelivery() {
  const res = await fetch("/api/Supabase/checkout_user", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch checkout records");
  return data;
}



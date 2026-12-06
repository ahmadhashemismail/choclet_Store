import { Product } from "@/lib/types/product";

export async function GetCartProduct(accountId: number){
  const res = await fetch(`/api/neon/accounts/getCartUserDetailes?accountId=${accountId}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch products");
  return data;
}
export async function getUserProductById(id: number): Promise<
Product> {
  const res = await fetch(`/api/neon/product/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch product");
  return data;
}

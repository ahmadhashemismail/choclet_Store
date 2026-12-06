import { account } from "@/lib/types/account";

export async function GetAccountName() {
  const res = await fetch("/api/neon/accounts/getAccountName", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch account name");
  return data;
}
import { pool } from "@/lib/db";
import { getAdminApiError } from "@/lib/auth/admin";
import { NextResponse } from "next/server";
export async function GET(request: Request) {
  const authError = await getAdminApiError();
  if (authError) return authError;

  try {
    const accountId = Number(new URL(request.url).searchParams.get("accountId"));

    if (!Number.isInteger(accountId) || accountId <= 0) {
      return NextResponse.json({ error: "Invalid account ID" }, { status: 400 });
    }

    const res = await pool.query(
      "SELECT product_id, quantity FROM cart WHERE account_id = $1 " ,
      [accountId]
    );

    return NextResponse.json(res.rows, { status: 200 });
  } catch (error) {
    console.error("Error fetching cart items", error);
    return NextResponse.json({ error: "Failed to fetch cart items" }, { status: 500 });
  }
}

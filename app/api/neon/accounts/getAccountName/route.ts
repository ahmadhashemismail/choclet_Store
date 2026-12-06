import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const { accountId } = await getAuthState();
  if (!accountId) {
    return NextResponse.json(
      { error: "Could not find the signed-in account." },
      { status: 401 },
    );
  }

  const account = await pool.query("SELECT name FROM accounts WHERE id = $1", 
    [accountId],
  );
  return NextResponse.json({ name: account.rows[0].name });
}

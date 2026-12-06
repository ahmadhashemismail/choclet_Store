import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export async function GET() {
  const { accountId } = await getAuthState();

  if (!accountId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const account = await pool.query(
    "SELECT name FROM accounts WHERE id = $1",
    [accountId],
  );
  const name = account.rows[0]?.name;

  if (!name) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const { data, error } = await supabaseAdmin()
    .from("delevary")
    .select("id, name, checkout_id")
    .eq("name", name)
    .order("id", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

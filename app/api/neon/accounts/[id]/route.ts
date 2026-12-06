import { pool } from "@/lib/db";
import { clerkClient } from "@clerk/nextjs/server";
import { getAdminApiError } from "@/lib/auth/admin";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await getAdminApiError();
  if (authError) return authError;

  const { id } = await params;
  const account_Id = Number(id);

  if (!Number.isInteger(account_Id) || account_Id <= 0) {
    return NextResponse.json({ error: "Invalid account id" }, { status: 400 });
  }

  try {
    const res = await pool.query(
      "SELECT id, name, email, account_id FROM accounts WHERE id = $1",
      [account_Id],
    );
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    const account = res.rows[0];
    let imageUrl: string | null = null;
    if (account.account_id) {
      try {
        const clerk = await clerkClient();
        imageUrl = (await clerk.users.getUser(account.account_id)).imageUrl;
      } catch (profileError) {
        console.error("Could not load account profile photo:", profileError);
      }
    }
    const { account_id: _accountId, ...accountDetails } = account;
    return NextResponse.json({ ...accountDetails, imageUrl }, { status: 200 });
  } catch (error) {
    console.error("Error fetching account:", error);
    return NextResponse.json({ error: "Failed to fetch account" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await getAdminApiError();
  if (authError) return authError;

  const { id } = await params;
  const account_Id = Number(id);
  try {
    const res = await pool.query("DELETE FROM accounts WHERE id = $1 RETURNING *", [account_Id]);
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "account not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "acount deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  } 
}

import { currentUser } from "@clerk/nextjs/server";
import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId, accountId } = await getAuthState();

  if (!userId || !accountId) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Could not load the signed-in Clerk user." },
      { status: 401 },
    );
  }

  const name =
    user.fullName?.trim() ||
    [user.firstName, user.lastName]
      .filter((part) => part?.trim())
      .join(" ")
      .trim() ||
    user.primaryEmailAddress?.emailAddress.split("@")[0];

  if (!name) {
    return NextResponse.json(
      { error: "The Clerk profile does not have a name to sync." },
      { status: 400 },
    );
  }

  const result = await pool.query(
    "UPDATE accounts SET name = $1 WHERE id = $2 AND name IS DISTINCT FROM $1",
    [name, accountId],
  );

  return NextResponse.json({ updated: (result.rowCount ?? 0) > 0 });
}

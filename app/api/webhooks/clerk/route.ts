import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(request: NextRequest) {
  let event;

  try {
    event = await verifyWebhook(request);
  } catch {
    return NextResponse.json(
      { error: "Invalid Clerk webhook signature." },
      { status: 400 },
    );
  }

  if (event.type !== "user.updated") {
    return NextResponse.json({ received: true });
  }

  const { id, first_name, last_name } = event.data;
  const name = [first_name, last_name]
    .filter((part) => part?.trim())
    .join(" ")
    .trim();

  if (!name) {
    return NextResponse.json({ received: true, updated: false });
  }

  const result = await pool.query(
    "UPDATE accounts SET name = $1 WHERE account_id = $2",
    [name, id],
  );

  return NextResponse.json({
    received: true,
    updated: (result.rowCount ?? 0) > 0,
  });
}

"use server";

import { revalidatePath } from "next/cache";
import { isDeliveryOrAdmin } from "@/lib/auth/admin";
import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import { supabaseAdmin } from "@/utils/supabase/admin";

export async function createDelevaryAction(formData: FormData) {
  if (!(await isDeliveryOrAdmin())) {
    throw new Error("Delivery access is required.");
  }

  const checkoutId = Number(formData.get("checkout_id"));

  if (!Number.isInteger(checkoutId) || checkoutId <= 0) {
    throw new Error("A valid checkout ID is required.");
  }

  const { accountId } = await getAuthState();

  if (!accountId) {
    throw new Error("Please sign in before accepting a delivery.");
  }

  const accountResult = await pool.query(
    "SELECT name FROM accounts WHERE id = $1",
    [accountId],
  );
  const name = String(accountResult.rows[0]?.name ?? "").trim();

  if (!name) {
    throw new Error("Could not find the name for your account.");
  }

  const supabase = supabaseAdmin();
  const { data: checkout, error: checkoutError } = await supabase
    .from("checkout")
    .select("id, accepted")
    .eq("id", checkoutId)
    .maybeSingle();

  if (checkoutError) {
    throw new Error(`Could not load checkout: ${checkoutError.message}`);
  }

  if (!checkout) {
    throw new Error("Checkout not found.");
  }

  if (checkout.accepted) {
    throw new Error("This checkout has already been accepted.");
  }

  const { data: claimedCheckout, error: claimError } = await supabase
    .from("checkout")
    .update({ accepted: true, delivary_id: accountId })
    .eq("id", checkoutId)
    .or("accepted.eq.false,accepted.is.null")
    .select("id")
    .maybeSingle();

  if (claimError) {
    throw new Error(
      `Could not mark checkout as accepted: ${claimError.message}`,
    );
  }

  if (!claimedCheckout) {
    throw new Error("This checkout has already been accepted.");
  }

  const { error } = await supabase
    .from("delevary")
    .insert({
      name,
      checkout_id: checkoutId,
    })
    .select()
    .single();

  if (error) {
    const { error: resetError } = await supabase
      .from("checkout")
      .update({ accepted: false, delivary_id: null })
      .eq("id", checkoutId)
      .eq("accepted", true);

    if (resetError) {
      throw new Error(
        `Could not create delivery: ${error.message}. Could not reset checkout acceptance: ${resetError.message}.`,
      );
    }

    throw new Error(`Could not accept delivery: ${error.message}`);
  }

  revalidatePath("/delivery-checkout");
  revalidatePath("/delivery-checkout/accepted");
}

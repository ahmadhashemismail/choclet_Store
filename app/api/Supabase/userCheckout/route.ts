import { NextResponse } from 'next/server';
import { getDeliveryApiError } from '@/lib/auth/admin';
import { getAuthState } from '@/lib/auth/getacountid';
import { pool } from '@/lib/db';
import { supabaseAdmin } from '@/utils/supabase/admin';

type CheckoutCartRow = {
  product_id: number | string;
  name: string;
  unit_price: number | string;
  image_url: string | null;
  quantity: number | string;
};

export async function GET() {
  const authError = await getDeliveryApiError();
  if (authError) return authError;

  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from('checkout')
    .select('*')
    .or('accepted.eq.false,accepted.is.null');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 200 });
}


export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Invalid checkout details' }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const customerName =
    typeof body.user_Name === 'string' ? body.user_Name.trim() : '';
  const phoneNumber = Number(body.phone_Number);

  if (!customerName || !Number.isFinite(phoneNumber) || phoneNumber <= 0) {
    return NextResponse.json(
      { error: 'A customer name and valid phone number are required' },
      { status: 400 },
    );
  }

  const { accountId } = await getAuthState();
  if (!accountId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const cart = await pool.query<CheckoutCartRow>(
    `SELECT p.id AS product_id, p.name, p.price AS unit_price,
            p.image_url, c.quantity
     FROM cart c
     JOIN products p ON p.id = c.product_id
     WHERE c.account_id = $1
     ORDER BY p.id`,
    [accountId],
  );

  if (!cart.rows.length) {
    return NextResponse.json(
      { error: 'Your cart has no products to check out' },
      { status: 400 },
    );
  }

  const cartRows: CheckoutCartRow[] = cart.rows;
  const items = cartRows.map((row) => ({
    product_id: Number(row.product_id),
    name: String(row.name),
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    image_url: typeof row.image_url === 'string' ? row.image_url : null,
  }));
  const subtotal = items.reduce(
    (total, item) => total + item.unit_price * item.quantity,
    0,
  );
  const price = Number((subtotal * 1.08).toFixed(2));

  if (
    !Number.isFinite(price) ||
    items.some(
      (item) =>
        !Number.isFinite(item.unit_price) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0,
    )
  ) {
    return NextResponse.json(
      { error: 'Cart contains invalid product data' },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseAdmin()
    .from('checkout')
    .insert({
      user_Name: customerName,
      phone_Number: phoneNumber,
      price,
      accepted: false,
      account_id: accountId,
      items,
    })
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}

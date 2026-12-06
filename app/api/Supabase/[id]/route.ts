import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params;
  const id = Number(idParam);

  if (!Number.isInteger(id) ) {
    return NextResponse.json({ error: 'Invalid user chekout  ID' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin()
    .from('checkout')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'checkout user not found' }, { status: 404 });
  }

  return NextResponse.json(data, { status: 200 });
}
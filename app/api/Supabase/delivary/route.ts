import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET() {
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from('delevary')
    .select('*')
    

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 200 });
}




import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET() {
  const [acc, txn, aud] = await Promise.all([
    supabase.from('accounts').select('*').order('account_id'),
    supabase.from('transactions').select('*').order('txn_id', { ascending: false }).limit(8),
    supabase.from('audit_logs').select('*').order('log_id', { ascending: false }).limit(8),
  ]);
  return NextResponse.json({ accounts: acc.data || [], transactions: txn.data || [], audits: aud.data || [] });
}

export async function POST(req) {
  const { fromId, toId, amount } = await req.json();
  const start = Date.now();
  const { data, error } = await supabase.rpc('rpc_execute_transfer', {
    p_from: Number(fromId),
    p_to: Number(toId),
    p_amt: Number(amount),
  });
  return NextResponse.json({ result: data || { status: 'FAILED', message: error?.message }, durationMs: Date.now() - start });
}

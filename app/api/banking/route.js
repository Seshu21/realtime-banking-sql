import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Automatically strip /rest/v1 or trailing slashes so PostgREST never doubles the path
const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aajgsxhoxwrpdtdsitge.supabase.co';
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

const supabase = createClient(
  cleanUrl,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET() {
  const [acc, fraud, aud] = await Promise.all([
    supabase.from('v_customer_portfolio_rank').select('*').order('wealth_rank'),
    supabase.from('v_fraud_velocity_monitor').select('*').limit(10),
    supabase.from('audit_logs').select('*').order('log_id', { ascending: false }).limit(10),
  ]);
  return NextResponse.json({
    accounts: acc.data || [],
    transactions: fraud.data || [],
    audits: aud.data || [],
  });
}

export async function POST(req) {
  const body = await req.json();
  const start = Date.now();

  if (body.action === 'SQL_QUERY') {
    const { data, error } = await supabase.rpc('rpc_run_readonly_sql', {
      p_sql: body.sql,
    });
    return NextResponse.json({
      result: data || { status: 'FAILED', message: error?.message, rows: [] },
      sqlExecuted: body.sql,
      durationMs: Date.now() - start,
    });
  }

  if (body.action === 'EOD_BATCH') {
    const { data, error } = await supabase.rpc('rpc_trigger_eod_batch', { p_rate: Number(body.rate || 4.5) });
    return NextResponse.json({
      result: data || { status: 'FAILED', message: error?.message },
      sqlExecuted: `CALL sp_run_eod_interest_batch(${body.rate || 4.5});`,
      durationMs: Date.now() - start,
    });
  }

  const { fromId, toId, amount } = body;
  const { data, error } = await supabase.rpc('rpc_execute_transfer', {
    p_from: Number(fromId),
    p_to: Number(toId),
    p_amt: Number(amount),
  });
  return NextResponse.json({
    result: data || { status: 'FAILED', message: error?.message },
    sqlExecuted: `CALL sp_transfer_funds(${fromId}, ${toId}, ${amount});`,
    durationMs: Date.now() - start,
  });
}

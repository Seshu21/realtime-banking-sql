'use client';
import { useState, useEffect } from 'react';

export default function BankingDashboard() {
  const [data, setData] = useState({ accounts: [], transactions: [], audits: [] });
  const [fromId, setFromId] = useState(1);
  const [toId, setToId] = useState(2);
  const [amount, setAmount] = useState(5000);
  const [log, setLog] = useState('Ready to execute PL/pgSQL procedures...');
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    const res = await fetch('/api/banking');
    setData(await res.json());
  };

  useEffect(() => { loadData(); }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/banking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromId, toId, amount }),
    });
    const json = await res.json();
    setLog(`CALL sp_transfer_funds(${fromId}, ${toId}, ${amount}); -> ${json.result.status}: ${json.result.message} (${json.durationMs}ms)`);
    await loadData();
    setLoading(false);
  };

  const card = { background: '#1e293b', padding: '16px', borderRadius: '10px', border: '1px solid #334155' };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '4px' }}>Core Banking Real-Time SQL & PL/SQL Lab</h1>
      <p style={{ color: '#94a3b8', marginTop: 0 }}>Live Stored Procedures, Row-Level Locking & Trigger Audit Logs</p>

      {/* Account Balances */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {data.accounts.map((a) => (
          <div key={a.account_id} style={card}>
            <div style={{ fontSize: '12px', color: '#38bdf8' }}>ID #{a.account_id} • {a.account_type}</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', margin: '4px 0' }}>{a.holder_name}</div>
            <div style={{ fontSize: '24px', color: '#4ade80' }}>₹{Number(a.balance).toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>

      {/* Transfer Simulator + Live PL/SQL Console */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <form onSubmit={handleTransfer} style={card}>
          <h3 style={{ marginTop: 0 }}>Execute Atomic Transfer</h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input type="number" value={fromId} onChange={(e) => setFromId(e.target.value)} placeholder="From ID" style={{ width: '30%', padding: '8px' }} />
            <input type="number" value={toId} onChange={(e) => setToId(e.target.value)} placeholder="To ID" style={{ width: '30%', padding: '8px' }} />
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" style={{ width: '40%', padding: '8px' }} />
          </div>
          <button disabled={loading} type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', width: '100%' }}>
            {loading ? 'Executing Procedure...' : 'Run sp_transfer_funds()'}
          </button>
        </form>

        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Under-the-Hood SQL Execution Log</h3>
          <pre style={{ background: '#020617', padding: '12px', borderRadius: '6px', color: '#a7f3d0', whiteSpace: 'pre-wrap', fontSize: '13px' }}>
            {log}
          </pre>
        </div>
      </div>

      {/* Live Ledger & Trigger Audit Logs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Transactions Ledger</h3>
          {data.transactions.map((t) => (
            <div key={t.txn_id} style={{ fontSize: '13px', padding: '6px 0', borderBottom: '1px solid #334155' }}>
              #{t.txn_id}: Acc {t.from_account} → Acc {t.to_account} | <b>₹{t.amount}</b>
            </div>
          ))}
        </div>

        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Trigger Audit Logs (trg_account_audit)</h3>
          {data.audits.map((l) => (
            <div key={l.log_id} style={{ fontSize: '13px', padding: '6px 0', borderBottom: '1px solid #334155' }}>
              Acc #{l.account_id}: ₹{l.old_balance} → <b style={{ color: '#fbbf24' }}>₹{l.new_balance}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

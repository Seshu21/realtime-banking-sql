'use client';
import { useState, useEffect } from 'react';

export default function CitiStyleBankingDashboard() {
  const [data, setData] = useState({ accounts: [], transactions: [], audits: [] });
  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const [fromId, setFromId] = useState(1);
  const [toId, setToId] = useState(2);
  const [amount, setAmount] = useState(15000);
  const [loading, setLoading] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState([
    {
      time: new Date().toLocaleTimeString(),
      status: 'READY',
      sql: '-- Connected to PostgreSQL PL/pgSQL Engine',
      ms: 0,
    },
  ]);

  const loadData = async () => {
    const res = await fetch('/api/banking');
    setData(await res.json());
  };

  useEffect(() => {
    loadData();
  }, []);

  const executeAction = async (payload) => {
    setLoading(true);
    const res = await fetch('/api/banking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setConsoleLogs((prev) => [
      {
        time: new Date().toLocaleTimeString(),
        status: json.result.status,
        sql: `${json.sqlExecuted} => ${json.result.message}`,
        ms: json.durationMs,
      },
      ...prev.slice(0, 6),
    ]);
    await loadData();
    setLoading(false);
  };

  const totalAssets = data.accounts.reduce((sum, a) => sum + Number(a.balance || 0), 0);
  const fraudAlerts = data.transactions.filter((t) => t.risk_flag !== 'NORMAL').length;

  const cardStyle = {
    background: '#FFFFFF',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    padding: '20px',
  };

  return (
    <div>
      {/* Citibank Signature Top Navy Navigation Bar */}
      <header style={{ background: 'linear-gradient(90deg, #003B70 0%, #002D56 100%)', color: '#FFFFFF', borderBottom: '3px solid #D9261C' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px' }}>
              citi<span style={{ color: '#00BDF2', fontWeight: '400' }}>core</span>
            </div>
            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.12)', padding: '3px 10px', borderRadius: '12px' }}>
              Enterprise SQL &amp; PL/SQL Lab
            </span>
          </div>
          <nav style={{ display: 'flex', gap: '8px' }}>
            {['OVERVIEW', 'TRANSFERS & BATCH', 'FRAUD & AUDIT'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: activeTab === tab ? '#00BDF2' : 'transparent',
                  color: activeTab === tab ? '#002D56' : '#E2E8F0',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px' }}>
        {/* Executive KPI Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ ...cardStyle, borderLeft: '4px solid #003B70' }}>
            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>TOTAL ASSETS UNDER MANAGEMENT</div>
            <div style={{ fontSize: '26px', fontWeight: '700', color: '#003B70', marginTop: '6px' }}>
              ₹{totalAssets.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '11px', color: '#16A34A', marginTop: '4px' }}>● Live CTE Aggregation</div>
          </div>

          <div style={{ ...cardStyle, borderLeft: '4px solid #00BDF2' }}>
            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>ACTIVE ACCOUNTS</div>
            <div style={{ fontSize: '26px', fontWeight: '700', color: '#0F172A', marginTop: '6px' }}>{data.accounts.length}</div>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Ranked via DENSE_RANK()</div>
          </div>

          <div style={{ ...cardStyle, borderLeft: `4px solid ${fraudAlerts > 0 ? '#D9261C' : '#16A34A'}` }}>
            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>VELOCITY &amp; RISK FLAGS</div>
            <div style={{ fontSize: '26px', fontWeight: '700', color: fraudAlerts > 0 ? '#D9261C' : '#16A34A', marginTop: '6px' }}>
              {fraudAlerts} Alerts
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>LAG() &amp; 10-Min Sliding Window</div>
          </div>

          <div style={{ ...cardStyle, borderLeft: '4px solid #F59E0B' }}>
            <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>TRIGGER AUDIT ENTRIES</div>
            <div style={{ fontSize: '26px', fontWeight: '700', color: '#0F172A', marginTop: '6px' }}>{data.audits.length}</div>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>AFTER UPDATE Trigger Active</div>
          </div>
        </div>

        {/* Account Cards with SQL Window Function Ranks & Liquidity Bars */}
        <h3 style={{ color: '#003B70', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
          Deposit Accounts &amp; Wealth Ranking (v_customer_portfolio_rank)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {data.accounts.map((acc) => (
            <div key={acc.account_id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#003B70', background: '#E0F2FE', padding: '3px 8px', borderRadius: '4px' }}>
                  {acc.account_type} • #{acc.account_id}
                </span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>
                  Wealth Rank #{acc.wealth_rank}
                </span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: '700', marginTop: '10px' }}>{acc.holder_name}</div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#003B70', margin: '6px 0' }}>
                ₹{Number(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>
                  <span>Bank Liquidity Share</span>
                  <span>{acc.liquidity_share_pct}% ({acc.txn_count} txns)</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${acc.liquidity_share_pct}%`, height: '100%', background: '#00BDF2' }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Center: Wire Transfer + EOD Batch + Live PL/SQL Console */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '16px', marginBottom: '24px' }}>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 12px 0', color: '#003B70', fontSize: '15px' }}>Wire Transfer &amp; Batch Operations</h3>
            <form onSubmit={(e) => { e.preventDefault(); executeAction({ action: 'TRANSFER', fromId, toId, amount }); }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>Debit Account</label>
                  <select value={fromId} onChange={(e) => setFromId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px' }}>
                    {data.accounts.map((a) => (
                      <option key={a.account_id} value={a.account_id}>#{a.account_id} - {a.holder_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>Credit Account</label>
                  <select value={toId} onChange={(e) => setToId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px' }}>
                    {data.accounts.map((a) => (
                      <option key={a.account_id} value={a.account_id}>#{a.account_id} - {a.holder_name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>Transfer Amount (INR) — Try ≥ ₹50,000 for Fraud Alert</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }} />
              </div>
              <button disabled={loading} type="submit" style={{ width: '100%', background: '#003B70', color: '#FFF', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>
                {loading ? 'Processing ACID Transaction...' : 'Execute Wire Transfer (sp_transfer_funds)'}
              </button>
            </form>

            <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '16px 0' }} />

            <button
              disabled={loading}
              type="button"
              onClick={() => executeAction({ action: 'EOD_BATCH', rate: 4.5 })}
              style={{ width: '100%', background: '#F1F5F9', color: '#003B70', border: '1px solid #003B70', padding: '9px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
            >
              Run End-of-Day Savings Interest Batch (4.5% p.a. Cursor)
            </button>
          </div>

          {/* Live SQL & PL/SQL Execution Terminal */}
          <div style={{ ...cardStyle, background: '#0B1120', color: '#E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, color: '#00BDF2', fontSize: '14px' }}>LIVE PL/SQL EXECUTION INSPECTOR</h3>
              <span style={{ fontSize: '11px', color: '#94A3B8' }}>PostgreSQL 15 • ACID / FOR UPDATE</span>
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {consoleLogs.map((l, idx) => (
                <div key={idx} style={{ background: '#1E293B', padding: '8px 10px', borderRadius: '6px', borderLeft: `3px solid ${l.status === 'FAILED' ? '#EF4444' : '#10B981'}` }}>
                  <div style={{ color: '#94A3B8', fontSize: '11px' }}>[{l.time}] • Execution: {l.ms}ms • {l.status}</div>
                  <div style={{ color: '#A7F3D0', marginTop: '2px' }}>{l.sql}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Lists: Fraud Velocity Ledger & Trigger Audit Trail */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '16px' }}>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 12px 0', color: '#003B70', fontSize: '15px' }}>
              Real-Time Transaction &amp; Fraud Velocity Monitor (Window Functions)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '0.6fr 1.4fr 1fr 0.9fr 1.1fr', fontSize: '11px', fontWeight: '700', color: '#64748B', padding: '8px 0', borderBottom: '2px solid #E2E8F0' }}>
              <span>TXN</span>
              <span>ROUTE</span>
              <span>AMOUNT</span>
              <span>10M VEL</span>
              <span>RISK STATUS</span>
            </div>
            {data.transactions.map((t) => (
              <div key={t.txn_id} style={{ display: 'grid', gridTemplateColumns: '0.6fr 1.4fr 1fr 0.9fr 1.1fr', fontSize: '12px', padding: '10px 0', borderBottom: '1px solid #F1F5F9', alignItems: 'center' }}>
                <span style={{ fontWeight: '600' }}>#{t.txn_id}</span>
                <span>Acc #{t.from_account} → #{t.to_account}</span>
                <span style={{ fontWeight: '600' }}>₹{Number(t.amount).toLocaleString('en-IN')}</span>
                <span>{t.txns_in_10m} txns</span>
                <span>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: '700',
                    padding: '3px 7px',
                    borderRadius: '4px',
                    background: t.risk_flag === 'NORMAL' ? '#DCFCE7' : '#FEE2E2',
                    color: t.risk_flag === 'NORMAL' ? '#166534' : '#991B1B',
                  }}>
                    {t.risk_flag}
                  </span>
                </span>
              </div>
            ))}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 12px 0', color: '#003B70', fontSize: '15px' }}>
              Immutable Trigger Audit Log (trg_account_audit)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '0.6fr 0.8fr 1fr 1fr', fontSize: '11px', fontWeight: '700', color: '#64748B', padding: '8px 0', borderBottom: '2px solid #E2E8F0' }}>
              <span>LOG</span>
              <span>ACCOUNT</span>
              <span>OLD BAL</span>
              <span>NEW BAL</span>
            </div>
            {data.audits.map((a) => (
              <div key={a.log_id} style={{ display: 'grid', gridTemplateColumns: '0.6fr 0.8fr 1fr 1fr', fontSize: '12px', padding: '10px 0', borderBottom: '1px solid #F1F5F9', alignItems: 'center' }}>
                <span style={{ fontWeight: '600' }}>#{a.log_id}</span>
                <span>Acc #{a.account_id}</span>
                <span style={{ color: '#64748B' }}>₹{Number(a.old_balance).toLocaleString('en-IN')}</span>
                <span style={{ fontWeight: '700', color: '#003B70' }}>₹{Number(a.new_balance).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

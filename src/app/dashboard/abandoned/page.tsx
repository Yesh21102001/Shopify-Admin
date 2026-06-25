'use client';

import { useState, useEffect } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CheckoutItem {
  name: string;
  quantity: number;
  price: number;
}

interface AbandonedCheckout {
  _id: string;
  customer: { name: string; email: string } | null;
  items: CheckoutItem[];
  total: number;
  createdAt: string;
}

// ─── Inline fallback data ─────────────────────────────────────────────────────

const FALLBACK_DATA: AbandonedCheckout[] = [
  {
    _id: 'ach_001',
    customer: { name: 'Priya Reddy', email: 'priya.reddy@example.com' },
    items: [
      { name: 'Wireless Earbuds Pro', quantity: 1, price: 2499 },
      { name: 'Charging Case', quantity: 1, price: 499 },
    ],
    total: 2998,
    createdAt: '2026-06-24T08:15:00Z',
  },
  {
    _id: 'ach_002',
    customer: null,
    items: [
      { name: 'Slim Leather Wallet', quantity: 2, price: 899 },
    ],
    total: 1798,
    createdAt: '2026-06-23T14:42:00Z',
  },
  {
    _id: 'ach_003',
    customer: { name: 'Arjun Mehta', email: 'arjun.mehta@example.com' },
    items: [
      { name: 'Running Shoes X3', quantity: 1, price: 3999 },
      { name: 'Sports Socks Pack', quantity: 1, price: 349 },
      { name: 'Water Bottle 1L', quantity: 1, price: 599 },
    ],
    total: 4947,
    createdAt: '2026-06-23T09:00:00Z',
  },
  {
    _id: 'ach_004',
    customer: { name: 'Sneha Iyer', email: 'sneha.iyer@example.com' },
    items: [
      { name: 'Desk Lamp LED', quantity: 1, price: 1299 },
    ],
    total: 1299,
    createdAt: '2026-06-22T18:30:00Z',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRelativeTime(isoDate: string): string {
  const now = new Date('2026-06-24T12:00:00Z');
  const then = new Date(isoDate);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function summariseItems(items: CheckoutItem[]): string {
  if (items.length === 0) return '—';
  if (items.length === 1) return `${items[0].name} ×${items[0].quantity}`;
  const first = `${items[0].name} ×${items[0].quantity}`;
  const rest = items.length - 1;
  return `${first} +${rest} more`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RecoverButton({ checkoutId, email }: { checkoutId: string; email?: string }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSend() {
    setLoading(true);
    // In production: call API to send recovery email
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 800);
  }

  if (!email) {
    return (
      <span style={{ color: '#6d7175', fontSize: '13px' }}>No email</span>
    );
  }

  if (sent) {
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        color: '#000000',
        fontSize: '13px',
        fontWeight: 500,
      }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 7l3.5 3.5L12 3.5" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Sent
      </span>
    );
  }

  return (
    <button
      onClick={handleSend}
      disabled={loading}
      aria-label={`Send recovery email for checkout ${checkoutId}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        fontSize: '13px',
        fontWeight: 450,
        color: loading ? '#6d7175' : '#303030',
        background: '#ffffff',
        border: '1px solid #c9cccf',
        borderRadius: '6px',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        if (!loading) {
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#8c9196';
          (e.currentTarget as HTMLButtonElement).style.background = '#f6f6f7';
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = '#c9cccf';
        (e.currentTarget as HTMLButtonElement).style.background = '#ffffff';
      }}
      onFocus={e => {
        (e.currentTarget as HTMLButtonElement).style.outline = '2px solid #005bd3';
        (e.currentTarget as HTMLButtonElement).style.outlineOffset = '2px';
      }}
      onBlur={e => {
        (e.currentTarget as HTMLButtonElement).style.outline = 'none';
      }}
    >
      {loading ? (
        <>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true" style={{ animation: 'spin 0.8s linear infinite' }}>
            <circle cx="6.5" cy="6.5" r="5" stroke="#c9cccf" strokeWidth="1.5"/>
            <path d="M6.5 1.5a5 5 0 0 1 5 5" stroke="#6d7175" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Sending…
        </>
      ) : (
        <>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
            <path d="M1.5 2.5l10 4-10 4v-3l7-1-7-1V2.5z" stroke="#303030" strokeWidth="1.2" strokeLinejoin="round"/>
          </svg>
          Send recovery email
        </>
      )}
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AbandonedCheckoutsPage() {
  const [checkouts, setCheckouts] = useState<AbandonedCheckout[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        // Dynamic import so missing module falls back gracefully
        const { getAbandonedCheckouts } = await import('@/lib/api');
        const res = await getAbandonedCheckouts();
        const arr = (res as any).data;
        if (!cancelled) setCheckouts(Array.isArray(arr) ? arr : FALLBACK_DATA);
      } catch {
        if (!cancelled) {
          setLoadError(true);
          setCheckouts(FALLBACK_DATA);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  // Use fallback immediately on first render so there's no flash
  const data = checkouts.length > 0 ? checkouts : FALLBACK_DATA;

  const totalAbandoned = data.reduce((sum, c) => sum + c.total, 0);
  const recoverable = Math.round(totalAbandoned * 0.15); // industry ~15% email recovery rate
  const withEmail = data.filter(c => c.customer?.email).length;
  const recoveryEligiblePct = data.length > 0 ? Math.round((withEmail / data.length) * 100) : 0;

  return (
    <>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        * { box-sizing: border-box; }
        body { margin: 0; }
        .ach-page {
          min-height: 100vh;
          background: #f6f6f7;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          color: #303030;
          font-size: 14px;
          line-height: 1.5;
        }
        .ach-inner {
          max-width: 1024px;
          margin: 0 auto;
          padding: 32px 24px 64px;
        }
        @media (max-width: 640px) {
          .ach-inner { padding: 20px 16px 48px; }
        }
        .ach-header {
          margin-bottom: 24px;
        }
        .ach-breadcrumb {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #6d7175;
          margin-bottom: 12px;
        }
        .ach-breadcrumb a {
          color: #6d7175;
          text-decoration: none;
        }
        .ach-breadcrumb a:hover { color: #303030; }
        .ach-title {
          font-size: 22px;
          font-weight: 600;
          color: #303030;
          margin: 0 0 4px;
          letter-spacing: -0.2px;
          text-wrap: balance;
        }
        .ach-subtitle {
          font-size: 13px;
          color: #6d7175;
          margin: 0;
        }
        .ach-summary-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }
        @media (max-width: 640px) {
          .ach-summary-row { grid-template-columns: 1fr; }
        }
        .ach-stat-card {
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 16px 20px;
        }
        .ach-stat-label {
          font-size: 12px;
          font-weight: 500;
          color: #6d7175;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }
        .ach-stat-value {
          font-size: 22px;
          font-weight: 600;
          color: #303030;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.3px;
        }
        .ach-stat-sub {
          font-size: 12px;
          color: #6d7175;
          margin-top: 3px;
        }
        .ach-recoverable .ach-stat-value { color: #000000; }
        .ach-card {
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          overflow: hidden;
        }
        .ach-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .ach-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .ach-table thead tr {
          border-bottom: 1px solid #e1e3e5;
          background: #f6f6f7;
        }
        .ach-table th {
          padding: 10px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 500;
          color: #6d7175;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          white-space: nowrap;
        }
        .ach-table td {
          padding: 14px 16px;
          vertical-align: middle;
          border-bottom: 1px solid #f1f2f3;
          color: #303030;
        }
        .ach-table tbody tr:last-child td {
          border-bottom: none;
        }
        .ach-table tbody tr:hover td {
          background: #fafafa;
        }
        .ach-customer-name {
          font-weight: 500;
          color: #303030;
        }
        .ach-customer-email {
          font-size: 12px;
          color: #6d7175;
          margin-top: 1px;
        }
        .ach-guest-badge {
          display: inline-block;
          padding: 2px 7px;
          background: #f6f6f7;
          border: 1px solid #e1e3e5;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
          color: #6d7175;
          letter-spacing: 0.2px;
        }
        .ach-items-text {
          color: #303030;
          max-width: 220px;
        }
        .ach-items-count {
          display: inline-block;
          margin-left: 6px;
          font-size: 11px;
          color: #6d7175;
        }
        .ach-total {
          font-variant-numeric: tabular-nums;
          font-weight: 500;
          white-space: nowrap;
        }
        .ach-time {
          color: #6d7175;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .ach-actions { white-space: nowrap; }
        .ach-empty {
          padding: 56px 24px;
          text-align: center;
        }
        .ach-empty-icon {
          margin: 0 auto 16px;
          width: 40px;
          height: 40px;
          background: #f6f6f7;
          border: 1px solid #e1e3e5;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ach-empty-title {
          font-size: 15px;
          font-weight: 600;
          color: #303030;
          margin: 0 0 6px;
        }
        .ach-empty-desc {
          font-size: 13px;
          color: #6d7175;
          margin: 0;
        }
        .ach-notice {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 10px 16px;
          background: #fff8e1;
          border-bottom: 1px solid #ffe082;
          font-size: 12px;
          color: #7a5c00;
        }
      `}</style>

      <div className="ach-page">
        <div className="ach-inner">

          {/* Breadcrumb */}
          <nav className="ach-breadcrumb" aria-label="Breadcrumb">
            <a href="/dashboard">Dashboard</a>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M4.5 2.5L7.5 6l-3 3.5" stroke="#c9cccf" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Abandoned checkouts</span>
          </nav>

          {/* Page header */}
          <header className="ach-header">
            <h1 className="ach-title">Abandoned checkouts</h1>
            <p className="ach-subtitle">
              {data.length} checkout{data.length !== 1 ? 's' : ''} abandoned
              {' '}·{' '}
              estimated {formatCurrency(recoverable)} recoverable
            </p>
          </header>

          {/* Summary cards */}
          <div className="ach-summary-row" role="region" aria-label="Summary statistics">
            <div className="ach-stat-card">
              <div className="ach-stat-label">Total abandoned value</div>
              <div className="ach-stat-value">{formatCurrency(totalAbandoned)}</div>
              <div className="ach-stat-sub">{data.length} checkout{data.length !== 1 ? 's' : ''}</div>
            </div>
            <div className="ach-stat-card ach-recoverable">
              <div className="ach-stat-label">Est. recoverable (15%)</div>
              <div className="ach-stat-value">{formatCurrency(recoverable)}</div>
              <div className="ach-stat-sub">via email recovery</div>
            </div>
            <div className="ach-stat-card">
              <div className="ach-stat-label">Email recovery eligible</div>
              <div className="ach-stat-value">{recoveryEligiblePct}%</div>
              <div className="ach-stat-sub">{withEmail} of {data.length} have email</div>
            </div>
          </div>

          {/* Main table card */}
          <div className="ach-card">
            {loadError && (
              <div className="ach-notice" role="alert">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
                  <circle cx="7" cy="7" r="6" stroke="#7a5c00" strokeWidth="1.2"/>
                  <path d="M7 4v3.5M7 9.5v.5" stroke="#7a5c00" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                Showing sample data — could not load from API.
              </div>
            )}

            {data.length === 0 ? (
              <div className="ach-empty" role="status">
                <div className="ach-empty-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M3 5h14M6 5V3h8v2M8 9v6M12 9v6M4 5l1 12h10L16 5" stroke="#8c9196" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="ach-empty-title">No abandoned checkouts</p>
                <p className="ach-empty-desc">When customers leave without completing a purchase, they will appear here.</p>
              </div>
            ) : (
              <div className="ach-table-wrap">
                <table className="ach-table" aria-label="Abandoned checkouts">
                  <thead>
                    <tr>
                      <th scope="col">Customer</th>
                      <th scope="col">Items</th>
                      <th scope="col">Total</th>
                      <th scope="col">Time abandoned</th>
                      <th scope="col">Recovery action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((checkout) => (
                      <tr key={checkout._id}>
                        <td>
                          {checkout.customer ? (
                            <div>
                              <div className="ach-customer-name">{checkout.customer.name}</div>
                              <div className="ach-customer-email">{checkout.customer.email}</div>
                            </div>
                          ) : (
                            <span className="ach-guest-badge">Guest</span>
                          )}
                        </td>
                        <td className="ach-items-text">
                          {summariseItems(checkout.items)}
                          {checkout.items.length > 1 && (
                            <span className="ach-items-count" aria-label={`${checkout.items.length} items total`}>
                              {checkout.items.length} items
                            </span>
                          )}
                        </td>
                        <td className="ach-total">{formatCurrency(checkout.total)}</td>
                        <td className="ach-time">
                          <time dateTime={checkout.createdAt}>
                            {getRelativeTime(checkout.createdAt)}
                          </time>
                        </td>
                        <td className="ach-actions">
                          <RecoverButton
                            checkoutId={checkout._id}
                            email={checkout.customer?.email}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

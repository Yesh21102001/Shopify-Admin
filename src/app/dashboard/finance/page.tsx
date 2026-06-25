'use client';

import { useState, useEffect } from 'react';
import { getFinanceOverview } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Transaction {
  _id: string;
  type: 'sale' | 'refund' | 'payout';
  amount: number;
  fee: number;
  net: number;
  orderNumber: string | null;
  date: string;
}

interface LastPayout {
  amount: number;
  date: string;
}

interface FinanceData {
  totalRevenue: number;
  pendingPayouts: number;
  lastPayout: LastPayout;
  transactions: Transaction[];
}

// ─── Fallback data ────────────────────────────────────────────────────────────

const FALLBACK_DATA: FinanceData = {
  totalRevenue: 128540,
  pendingPayouts: 4280,
  lastPayout: {
    amount: 12400,
    date: '2026-06-15',
  },
  transactions: [
    {
      _id: 'txn_001',
      type: 'sale',
      amount: 149.99,
      fee: 4.64,
      net: 145.35,
      orderNumber: '1001',
      date: '2026-06-23',
    },
    {
      _id: 'txn_002',
      type: 'sale',
      amount: 89.5,
      fee: 2.77,
      net: 86.73,
      orderNumber: '1002',
      date: '2026-06-22',
    },
    {
      _id: 'txn_003',
      type: 'refund',
      amount: 39.99,
      fee: 0,
      net: -39.99,
      orderNumber: '1006',
      date: '2026-06-21',
    },
    {
      _id: 'txn_004',
      type: 'sale',
      amount: 220.0,
      fee: 6.82,
      net: 213.18,
      orderNumber: '1007',
      date: '2026-06-20',
    },
    {
      _id: 'txn_005',
      type: 'payout',
      amount: 12400,
      fee: 0,
      net: -12400,
      orderNumber: null,
      date: '2026-06-15',
    },
    {
      _id: 'txn_006',
      type: 'sale',
      amount: 54.0,
      fee: 1.67,
      net: 52.33,
      orderNumber: '1008',
      date: '2026-06-14',
    },
    {
      _id: 'txn_007',
      type: 'refund',
      amount: 220.0,
      fee: 0,
      net: -220.0,
      orderNumber: '1004',
      date: '2026-06-13',
    },
    {
      _id: 'txn_008',
      type: 'sale',
      amount: 310.75,
      fee: 9.63,
      net: 301.12,
      orderNumber: '1009',
      date: '2026-06-12',
    },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getDescription(tx: Transaction): string {
  if (tx.type === 'sale') return `Order #${tx.orderNumber}`;
  if (tx.type === 'refund') return `Refund for #${tx.orderNumber}`;
  return 'Payout';
}

const PAGE_SIZE = 5;

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  action,
}: {
  label: string;
  value: string;
  sub?: string;
  action?: React.ReactNode;
}) {
  return (
    <div style={styles.card}>
      <p style={styles.cardLabel}>{label}</p>
      <p style={styles.cardValue}>{value}</p>
      {sub && <p style={styles.cardSub}>{sub}</p>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

function TypeBadge({ type }: { type: Transaction['type'] }) {
  const badgeStyles: Record<string, React.CSSProperties> = {
    sale: {
      background: '#e3f1df',
      color: '#1a7340',
      border: '1px solid #b5d5aa',
    },
    refund: {
      background: '#ffe5e5',
      color: '#d82c0d',
      border: '1px solid #f5b8b1',
    },
    payout: {
      background: '#f1f1f1',
      color: '#6d7175',
      border: '1px solid #d9d9d9',
    },
  };

  return (
    <span style={{ ...styles.badge, ...badgeStyles[type] }}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
}

function AmountCell({ tx }: { tx: Transaction }) {
  if (tx.type === 'sale') {
    return (
      <span style={{ color: '#303030', fontWeight: 500 }}>
        +{formatCurrency(tx.amount)}
      </span>
    );
  }
  if (tx.type === 'refund') {
    return (
      <span style={{ color: '#d82c0d', fontWeight: 500 }}>
        -{formatCurrency(tx.amount)}
      </span>
    );
  }
  return (
    <span style={{ color: '#6d7175', fontWeight: 500 }}>
      -{formatCurrency(tx.amount)}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function FinancePage() {
  const [data, setData] = useState<FinanceData>(FALLBACK_DATA);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [payoutRequested, setPayoutRequested] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await getFinanceOverview();
        if (!cancelled && result) setData((result as any).data ?? FALLBACK_DATA);
      } catch {
        // keep fallback data
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleTx = data.transactions.slice(0, visibleCount);
  const hasMore = visibleCount < data.transactions.length;

  function handleRequestPayout() {
    setPayoutRequested(true);
    setTimeout(() => setPayoutRequested(false), 3000);
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Finance</h1>
        {loading && <span style={styles.loadingPill}>Refreshing…</span>}
      </div>

      {/* Stat cards */}
      <div style={styles.cardGrid}>
        <StatCard
          label="Total revenue"
          value={formatCurrency(data.totalRevenue)}
          sub="All time"
        />
        <StatCard
          label="Pending payout"
          value={formatCurrency(data.pendingPayouts)}
          sub="Available to request"
          action={
            <button
              style={payoutRequested ? styles.btnRequested : styles.btnBlack}
              onClick={handleRequestPayout}
              disabled={payoutRequested}
            >
              {payoutRequested ? 'Requested' : 'Request payout'}
            </button>
          }
        />
        <StatCard
          label="Last payout"
          value={formatCurrency(data.lastPayout.amount)}
          sub={formatDate(data.lastPayout.date)}
        />
      </div>

      {/* Transactions */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Transactions</h2>
          <span style={styles.countPill}>{data.transactions.length}</span>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Date', 'Description', 'Type', 'Amount', 'Fee', 'Net'].map(
                  (col) => (
                    <th key={col} style={styles.th}>
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {visibleTx.map((tx, i) => (
                <tr
                  key={tx._id}
                  style={{
                    ...styles.tr,
                    background: i % 2 === 0 ? '#ffffff' : '#fafafa',
                  }}
                >
                  <td style={styles.td}>{formatDate(tx.date)}</td>
                  <td style={{ ...styles.td, fontWeight: 500 }}>
                    {getDescription(tx)}
                  </td>
                  <td style={styles.td}>
                    <TypeBadge type={tx.type} />
                  </td>
                  <td style={{ ...styles.td, ...styles.numericCell }}>
                    <AmountCell tx={tx} />
                  </td>
                  <td
                    style={{
                      ...styles.td,
                      ...styles.numericCell,
                      color: '#6d7175',
                    }}
                  >
                    {tx.fee > 0 ? `-${formatCurrency(tx.fee)}` : '—'}
                  </td>
                  <td
                    style={{
                      ...styles.td,
                      ...styles.numericCell,
                      fontWeight: 600,
                      color:
                        tx.net >= 0
                          ? '#303030'
                          : tx.type === 'refund'
                          ? '#d82c0d'
                          : '#6d7175',
                    }}
                  >
                    {tx.net >= 0
                      ? formatCurrency(tx.net)
                      : `-${formatCurrency(Math.abs(tx.net))}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Show more / pagination */}
        {(hasMore || visibleCount > PAGE_SIZE) && (
          <div style={styles.paginationRow}>
            {hasMore && (
              <button
                style={styles.btnOutline}
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show more
              </button>
            )}
            {visibleCount > PAGE_SIZE && (
              <button
                style={styles.btnGhost}
                onClick={() => setVisibleCount(PAGE_SIZE)}
              >
                Show less
              </button>
            )}
            <span style={styles.paginationInfo}>
              Showing {visibleTx.length} of {data.transactions.length}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  page: {
    background: '#f6f6f7',
    minHeight: '100vh',
    padding: '32px 24px 64px',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#303030',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: '#303030',
    margin: 0,
    letterSpacing: '-0.3px',
  },
  loadingPill: {
    fontSize: 12,
    color: '#6d7175',
    background: '#e1e3e5',
    borderRadius: 20,
    padding: '2px 10px',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 16,
    marginBottom: 32,
  },
  card: {
    background: '#ffffff',
    border: '1px solid #e1e3e5',
    borderRadius: 8,
    padding: '20px 24px',
  },
  cardLabel: {
    fontSize: 13,
    color: '#6d7175',
    fontWeight: 500,
    margin: '0 0 8px',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 700,
    color: '#303030',
    margin: '0 0 4px',
    letterSpacing: '-0.5px',
    fontVariantNumeric: 'tabular-nums',
  },
  cardSub: {
    fontSize: 13,
    color: '#6d7175',
    margin: 0,
  },
  btnBlack: {
    display: 'inline-block',
    background: '#303030',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '0.01em',
    transition: 'background 0.15s',
  },
  btnRequested: {
    display: 'inline-block',
    background: '#6d7175',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'not-allowed',
    letterSpacing: '0.01em',
  },
  section: {
    background: '#ffffff',
    border: '1px solid #e1e3e5',
    borderRadius: 8,
    overflow: 'hidden',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '16px 24px',
    borderBottom: '1px solid #e1e3e5',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#303030',
    margin: 0,
  },
  countPill: {
    fontSize: 12,
    fontWeight: 600,
    color: '#6d7175',
    background: '#f1f1f1',
    borderRadius: 20,
    padding: '2px 8px',
    fontVariantNumeric: 'tabular-nums',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
    fontVariantNumeric: 'tabular-nums',
  },
  th: {
    textAlign: 'left',
    padding: '10px 16px',
    fontSize: 12,
    fontWeight: 600,
    color: '#6d7175',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: '#fafafa',
    borderBottom: '1px solid #e1e3e5',
    whiteSpace: 'nowrap',
  },
  tr: {
    borderBottom: '1px solid #f1f1f1',
    transition: 'background 0.1s',
  },
  td: {
    padding: '12px 16px',
    color: '#303030',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  numericCell: {
    textAlign: 'right',
  },
  badge: {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 600,
    borderRadius: 4,
    padding: '2px 8px',
    letterSpacing: '0.03em',
    textTransform: 'capitalize',
  },
  paginationRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 16px',
    borderTop: '1px solid #e1e3e5',
  },
  btnOutline: {
    background: 'transparent',
    color: '#303030',
    border: '1px solid #c9cccf',
    borderRadius: 6,
    padding: '7px 14px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  btnGhost: {
    background: 'transparent',
    color: '#6d7175',
    border: 'none',
    padding: '7px 14px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    textDecoration: 'underline',
    textUnderlineOffset: 2,
  },
  paginationInfo: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#6d7175',
    fontVariantNumeric: 'tabular-nums',
  },
};

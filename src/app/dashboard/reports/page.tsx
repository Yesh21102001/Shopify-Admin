'use client';

import { useState, useEffect } from 'react';
import { BarChart2, Users, Package, ShoppingBag, CreditCard, Search } from 'lucide-react';
import { getReports } from '@/lib/api';

interface Report {
  _id: string;
  name: string;
  description: string;
  category: string;
  lastRun: string;
}

const FALLBACK_REPORTS: Report[] = [
  {
    _id: '1',
    name: 'Sales Overview',
    description: 'Total revenue, orders, and average order value over a selected period.',
    category: 'Sales',
    lastRun: '2026-06-23T10:30:00Z',
  },
  {
    _id: '2',
    name: 'Sales by Product',
    description: 'Breakdown of revenue and units sold per product or variant.',
    category: 'Sales',
    lastRun: '2026-06-22T08:15:00Z',
  },
  {
    _id: '3',
    name: 'Sales by Channel',
    description: 'Revenue attributed to each sales channel — online, in-store, wholesale.',
    category: 'Sales',
    lastRun: '2026-06-20T14:00:00Z',
  },
  {
    _id: '4',
    name: 'Customer Acquisition',
    description: 'New vs. returning customers and their first-purchase sources.',
    category: 'Customers',
    lastRun: '2026-06-21T09:00:00Z',
  },
  {
    _id: '5',
    name: 'Customer Lifetime Value',
    description: 'Average spend and order frequency segmented by cohort.',
    category: 'Customers',
    lastRun: '2026-06-19T11:45:00Z',
  },
  {
    _id: '6',
    name: 'Inventory Summary',
    description: 'Current stock levels, low-stock alerts, and days of supply per SKU.',
    category: 'Inventory',
    lastRun: '2026-06-23T07:00:00Z',
  },
  {
    _id: '7',
    name: 'Inventory Valuation',
    description: 'Total cost and retail value of on-hand inventory by location.',
    category: 'Inventory',
    lastRun: '2026-06-18T16:30:00Z',
  },
  {
    _id: '8',
    name: 'Orders by Status',
    description: 'Count of pending, fulfilled, cancelled, and refunded orders.',
    category: 'Orders',
    lastRun: '2026-06-23T12:00:00Z',
  },
  {
    _id: '9',
    name: 'Fulfillment Times',
    description: 'Average time from order placed to shipped, segmented by carrier.',
    category: 'Orders',
    lastRun: '2026-06-22T15:20:00Z',
  },
  {
    _id: '10',
    name: 'Profit & Loss',
    description: 'Revenue minus COGS, shipping costs, and refunds for a given period.',
    category: 'Finance',
    lastRun: '2026-06-17T10:00:00Z',
  },
  {
    _id: '11',
    name: 'Tax Summary',
    description: 'Collected taxes grouped by region and tax rate for compliance reporting.',
    category: 'Finance',
    lastRun: '2026-06-15T09:30:00Z',
  },
];

const CATEGORY_ORDER = ['Sales', 'Customers', 'Inventory', 'Orders', 'Finance'];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Sales: <BarChart2 size={16} />,
  Customers: <Users size={16} />,
  Inventory: <Package size={16} />,
  Orders: <ShoppingBag size={16} />,
  Finance: <CreditCard size={16} />,
};

function formatLastRun(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getReports();
        setReports(Array.isArray(data) && data.length > 0 ? data : FALLBACK_REPORTS);
      } catch {
        setReports(FALLBACK_REPORTS);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = reports.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = CATEGORY_ORDER.reduce<Record<string, Report[]>>((acc, cat) => {
    const items = filtered.filter((r) => r.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div style={{ backgroundColor: '#f6f6f7', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>

        {/* Page header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 600,
                color: '#303030',
                letterSpacing: '-0.01em',
              }}
            >
              Reports
            </h1>
            {!loading && (
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6d7175' }}>
                {filtered.length} {filtered.length === 1 ? 'report' : 'reports'}
                {search ? ' matching your search' : ' available'}
              </p>
            )}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', width: 260 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#8c9196',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search reports"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                height: 36,
                paddingLeft: 32,
                paddingRight: 12,
                fontSize: 14,
                color: '#303030',
                backgroundColor: '#ffffff',
                border: '1px solid #c9cccf',
                borderRadius: 8,
                outline: 'none',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#303030';
                e.currentTarget.style.boxShadow = '0 0 0 2px rgba(48,48,48,0.08)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#c9cccf';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e1e3e5',
              borderRadius: 12,
              padding: '48px 24px',
              textAlign: 'center',
              color: '#6d7175',
              fontSize: 14,
            }}
          >
            Loading reports…
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e1e3e5',
              borderRadius: 12,
              padding: '48px 24px',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: 0, fontSize: 14, color: '#303030', fontWeight: 500 }}>
              No reports found
            </p>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6d7175' }}>
              Try a different search term.
            </p>
          </div>
        )}

        {/* Grouped report sections */}
        {!loading &&
          Object.entries(grouped).map(([category, items]) => (
            <div key={category} style={{ marginBottom: 24 }}>
              {/* Category header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 4px',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    color: '#6d7175',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {CATEGORY_ICONS[category]}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#6d7175',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  {category}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: '#8c9196',
                    backgroundColor: '#e4e5e7',
                    borderRadius: 10,
                    padding: '1px 7px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {items.length}
                </span>
              </div>

              {/* Report card */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e1e3e5',
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                {items.map((report, idx) => (
                  <ReportRow
                    key={report._id}
                    report={report}
                    isLast={idx === items.length - 1}
                  />
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function ReportRow({ report, isLast }: { report: Report; isLast: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: isLast ? 'none' : '1px solid #e1e3e5',
        backgroundColor: hovered ? '#fafafa' : '#ffffff',
        transition: 'background-color 120ms ease',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      {/* Name + description */}
      <div style={{ flex: 1, minWidth: 200 }}>
        <p
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 600,
            color: '#303030',
            lineHeight: 1.4,
          }}
        >
          {report.name}
        </p>
        <p
          style={{
            margin: '3px 0 0',
            fontSize: 13,
            color: '#6d7175',
            lineHeight: 1.5,
          }}
        >
          {report.description}
        </p>
      </div>

      {/* Last run */}
      <div
        style={{
          fontSize: 13,
          color: '#8c9196',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
          minWidth: 110,
          textAlign: 'right',
        }}
      >
        {report.lastRun ? formatLastRun(report.lastRun) : '—'}
      </div>

      {/* View report button */}
      <button
        style={{
          height: 32,
          padding: '0 14px',
          fontSize: 13,
          fontWeight: 500,
          color: hovered ? '#ffffff' : '#303030',
          backgroundColor: hovered ? '#303030' : '#ffffff',
          border: '1px solid #303030',
          borderRadius: 8,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'background-color 120ms ease, color 120ms ease',
        }}
        onFocus={(e) => {
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(48,48,48,0.15)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        View report
      </button>
    </div>
  );
}

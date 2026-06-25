'use client';

import { useState, useEffect } from 'react';
import { getMarketingCampaigns } from '@/lib/api';

interface Campaign {
  _id: string;
  name: string;
  type: 'email' | 'automation';
  status: 'active' | 'completed' | 'draft';
  sent: number;
  opened: number;
  clicked: number;
  revenue: number;
  startedAt: string;
}

const fallbackCampaigns: Campaign[] = [
  {
    _id: '1',
    name: 'Summer Sale Announcement',
    type: 'email',
    status: 'active',
    sent: 24500,
    opened: 8820,
    clicked: 3185,
    revenue: 42600,
    startedAt: '2026-06-01T10:00:00Z',
  },
  {
    _id: '2',
    name: 'Abandoned Cart Recovery',
    type: 'automation',
    status: 'active',
    sent: 11340,
    opened: 5102,
    clicked: 2268,
    revenue: 31450,
    startedAt: '2026-05-15T08:00:00Z',
  },
  {
    _id: '3',
    name: 'Welcome Series — New Subscribers',
    type: 'automation',
    status: 'active',
    sent: 6200,
    opened: 4340,
    clicked: 1860,
    revenue: 18900,
    startedAt: '2026-04-20T09:00:00Z',
  },
  {
    _id: '4',
    name: 'Spring Collection Launch',
    type: 'email',
    status: 'completed',
    sent: 31800,
    opened: 9540,
    clicked: 2862,
    revenue: 67200,
    startedAt: '2026-03-10T10:00:00Z',
  },
  {
    _id: '5',
    name: 'Loyalty Rewards Promo',
    type: 'email',
    status: 'draft',
    sent: 0,
    opened: 0,
    clicked: 0,
    revenue: 0,
    startedAt: '2026-07-01T00:00:00Z',
  },
];

type FilterTab = 'all' | 'active' | 'automations' | 'email';

function formatCurrency(value: number): string {
  if (value === 0) return '$0';
  if (value >= 1000) {
    return '$' + (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return '$' + value.toLocaleString();
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function calcRate(part: number, total: number): string {
  if (total === 0) return '—';
  return ((part / total) * 100).toFixed(1) + '%';
}

export default function MarketingPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMarketingCampaigns();
        const arr = (res as any).data;
        setCampaigns(Array.isArray(arr) && arr.length > 0 ? arr : fallbackCampaigns);
      } catch {
        setCampaigns(fallbackCampaigns);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = campaigns.filter((c) => {
    if (activeTab === 'active') return c.status === 'active';
    if (activeTab === 'automations') return c.type === 'automation';
    if (activeTab === 'email') return c.type === 'email';
    return true;
  });

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'automations', label: 'Automations' },
    { key: 'email', label: 'Email' },
  ];

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        .mkt-page {
          min-height: 100vh;
          background: #f6f6f7;
          padding: 32px 32px 64px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          color: #303030;
        }

        /* Header */
        .mkt-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }
        .mkt-title {
          font-size: 20px;
          font-weight: 600;
          letter-spacing: -0.3px;
          color: #202223;
          margin: 0;
        }
        .btn-create {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #202223;
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 0 16px;
          height: 36px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s;
        }
        .btn-create:hover { background: #303030; }
        .btn-create:focus-visible {
          outline: 2px solid #202223;
          outline-offset: 2px;
        }
        .btn-create svg { flex-shrink: 0; }

        /* Tabs */
        .mkt-tabs {
          display: flex;
          gap: 2px;
          background: #fff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 3px;
          width: fit-content;
          margin-bottom: 24px;
        }
        .tab-btn {
          background: none;
          border: none;
          border-radius: 6px;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 500;
          color: #6d7175;
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
          white-space: nowrap;
        }
        .tab-btn:hover { color: #303030; background: #f6f6f7; }
        .tab-btn.active {
          background: #202223;
          color: #fff;
        }
        .tab-btn:focus-visible {
          outline: 2px solid #202223;
          outline-offset: 1px;
        }

        /* Grid */
        .mkt-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        @media (max-width: 840px) {
          .mkt-grid { grid-template-columns: 1fr; }
          .mkt-page { padding: 20px 16px 48px; }
        }

        /* Card */
        .campaign-card {
          background: #fff;
          border: 1px solid #e1e3e5;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .card-top {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .card-name-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }
        .card-name {
          font-size: 14px;
          font-weight: 600;
          color: #202223;
          line-height: 1.4;
          flex: 1;
        }
        .card-badges {
          display: flex;
          gap: 6px;
          flex-shrink: 0;
        }

        /* Badges */
        .badge {
          display: inline-flex;
          align-items: center;
          border-radius: 20px;
          padding: 2px 10px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.2px;
          white-space: nowrap;
        }
        .badge-email {
          background: #e3f0ff;
          color: #0066cc;
        }
        .badge-automation {
          background: #f0e8ff;
          color: #6b21a8;
        }
        .badge-active {
          background: #e3f7e8;
          color: #1a7f37;
        }
        .badge-completed {
          background: #f1f1f1;
          color: #6d7175;
        }
        .badge-draft {
          background: #fff8e1;
          color: #b47d00;
        }

        /* Start date */
        .card-date {
          font-size: 12px;
          color: #8c9196;
        }

        /* Divider */
        .card-divider {
          height: 1px;
          background: #f1f1f1;
          margin: 0 -20px;
        }

        /* Stats row */
        .stats-row {
          display: flex;
          gap: 0;
        }
        .stat-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding-right: 12px;
        }
        .stat-item + .stat-item {
          padding-left: 12px;
          padding-right: 12px;
          border-left: 1px solid #f1f1f1;
        }
        .stat-item:last-child {
          padding-right: 0;
        }
        .stat-label {
          font-size: 11px;
          color: #8c9196;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }
        .stat-value {
          font-size: 15px;
          font-weight: 600;
          color: #202223;
          font-variant-numeric: tabular-nums;
        }
        .stat-rate {
          font-size: 11px;
          color: #6d7175;
          font-variant-numeric: tabular-nums;
        }

        /* Revenue row */
        .revenue-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #f9f9f9;
          border: 1px solid #f1f1f1;
          border-radius: 8px;
          padding: 10px 14px;
        }
        .revenue-label {
          font-size: 12px;
          color: #6d7175;
          font-weight: 500;
        }
        .revenue-value {
          font-size: 16px;
          font-weight: 700;
          color: #202223;
          font-variant-numeric: tabular-nums;
        }
        .revenue-value.zero { color: #8c9196; }

        /* Actions */
        .card-actions {
          display: flex;
          gap: 8px;
        }
        .btn-action {
          flex: 1;
          height: 32px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid #e1e3e5;
          background: #fff;
          color: #303030;
          transition: background 0.12s, border-color 0.12s;
        }
        .btn-action:hover { background: #f6f6f7; border-color: #c9cccf; }
        .btn-action:focus-visible { outline: 2px solid #202223; outline-offset: 1px; }
        .btn-action.primary {
          background: #202223;
          color: #fff;
          border-color: #202223;
        }
        .btn-action.primary:hover { background: #303030; border-color: #303030; }

        /* Empty state */
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 64px 24px;
          color: #6d7175;
          font-size: 14px;
        }

        /* Loading skeleton */
        @keyframes shimmer {
          0% { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
          background-size: 800px 100%;
          animation: shimmer 1.4s infinite linear;
          border-radius: 6px;
        }
        .skeleton-card {
          background: #fff;
          border: 1px solid #e1e3e5;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
      `}</style>

      <div className="mkt-page">
        {/* Header */}
        <div className="mkt-header">
          <h1 className="mkt-title">Marketing</h1>
          <button className="btn-create">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            Create campaign
          </button>
        </div>

        {/* Tabs */}
        <div className="mkt-tabs" role="tablist" aria-label="Filter campaigns">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={activeTab === t.key}
              className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="mkt-grid">
          {loading ? (
            [0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton" style={{ height: 16, width: '60%' }} />
                <div className="skeleton" style={{ height: 12, width: '40%' }} />
                <div className="skeleton" style={{ height: 1, margin: '0 -20px' }} />
                <div style={{ display: 'flex', gap: 12 }}>
                  <div className="skeleton" style={{ flex: 1, height: 40 }} />
                  <div className="skeleton" style={{ flex: 1, height: 40 }} />
                  <div className="skeleton" style={{ flex: 1, height: 40 }} />
                </div>
                <div className="skeleton" style={{ height: 44, borderRadius: 8 }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <div className="skeleton" style={{ flex: 1, height: 32 }} />
                  <div className="skeleton" style={{ flex: 1, height: 32 }} />
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="empty-state">No campaigns match this filter.</div>
          ) : (
            filtered.map((c) => (
              <div key={c._id} className="campaign-card">
                {/* Top: name + badges */}
                <div className="card-top">
                  <div className="card-name-row">
                    <span className="card-name">{c.name}</span>
                    <div className="card-badges">
                      <span className={`badge badge-${c.type}`}>
                        {c.type === 'email' ? 'Email' : 'Automation'}
                      </span>
                      <span className={`badge badge-${c.status}`}>
                        {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <span className="card-date">
                    Started {formatDate(c.startedAt)}
                  </span>
                </div>

                <div className="card-divider" />

                {/* Stats row */}
                <div className="stats-row">
                  <div className="stat-item">
                    <span className="stat-label">Sent</span>
                    <span className="stat-value">{c.sent > 0 ? c.sent.toLocaleString() : '—'}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Opened</span>
                    <span className="stat-value">{c.opened > 0 ? c.opened.toLocaleString() : '—'}</span>
                    <span className="stat-rate">{calcRate(c.opened, c.sent)} open rate</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Clicked</span>
                    <span className="stat-value">{c.clicked > 0 ? c.clicked.toLocaleString() : '—'}</span>
                    <span className="stat-rate">{calcRate(c.clicked, c.sent)} click rate</span>
                  </div>
                </div>

                {/* Revenue */}
                <div className="revenue-row">
                  <span className="revenue-label">Revenue generated</span>
                  <span className={`revenue-value${c.revenue === 0 ? ' zero' : ''}`}>
                    {formatCurrency(c.revenue)}
                  </span>
                </div>

                {/* Actions */}
                <div className="card-actions">
                  <button className="btn-action">View report</button>
                  {c.status === 'draft' ? (
                    <button className="btn-action primary">Launch</button>
                  ) : c.status === 'active' ? (
                    <button className="btn-action primary">Edit</button>
                  ) : (
                    <button className="btn-action">Duplicate</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

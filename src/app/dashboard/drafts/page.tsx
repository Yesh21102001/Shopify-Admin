'use client'

import { useEffect, useState } from 'react'
import { getDraftOrders } from '@/lib/api'

const MOCK_DRAFTS = [
  {
    _id: 'draft-1',
    orderNumber: 'D1001',
    status: 'open',
    customer: { name: 'Priya Sharma', email: 'priya@example.com' },
    items: [
      { name: 'Classic White T-Shirt', qty: 2, price: 29.99 },
      { name: 'Yoga Mat Pro', qty: 1, price: 49.99 },
    ],
    total: 109.97,
    createdAt: '2026-06-20T10:30:00Z',
  },
  {
    _id: 'draft-2',
    orderNumber: 'D1002',
    status: 'invoice_sent',
    customer: { name: 'Arjun Mehta', email: 'arjun@example.com' },
    items: [
      { name: 'Wireless Headphones', qty: 1, price: 199.99 },
    ],
    total: 199.99,
    createdAt: '2026-06-21T14:00:00Z',
  },
  {
    _id: 'draft-3',
    orderNumber: 'D1003',
    status: 'open',
    customer: null,
    items: [
      { name: 'Canvas Backpack', qty: 1, price: 89.99 },
      { name: 'Stainless Steel Bottle', qty: 2, price: 34.99 },
    ],
    total: 159.97,
    createdAt: '2026-06-22T09:15:00Z',
  },
]

function StatusBadge({ status }: { status: string }) {
  const isInvoiceSent = status === 'invoice_sent'
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 500,
        letterSpacing: '0.01em',
        backgroundColor: isInvoiceSent ? '#e3f0ff' : '#f6f6f7',
        color: isInvoiceSent ? '#0066cc' : '#303030',
        border: isInvoiceSent ? '1px solid #b3d4f5' : '1px solid #e1e3e5',
      }}
    >
      {isInvoiceSent ? 'Invoice sent' : 'Open'}
    </span>
  )
}

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const results = await Promise.allSettled([getDraftOrders()])
      const result = results[0]
      if (result.status === 'fulfilled') {
        const d = result.value?.data
        const list = Array.isArray(d) ? d : d?.drafts ?? d?.draftOrders ?? []
        setDrafts(list.length > 0 ? list : MOCK_DRAFTS)
      } else {
        setDrafts(MOCK_DRAFTS)
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h1
          style={{
            fontSize: '20px',
            fontWeight: 600,
            color: '#303030',
            margin: 0,
          }}
        >
          Drafts
        </h1>
        <button
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            backgroundColor: '#0a0a0a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            letterSpacing: '0.01em',
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.backgroundColor =
              '#1a1a1a')
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.backgroundColor =
              '#0a0a0a')
          }
        >
          <span style={{ fontSize: '16px', lineHeight: 1 }}>+</span>
          Create draft order
        </button>
      </div>

      {/* Table card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e1e3e5',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '1px solid #e1e3e5' }}>
                {['Order', 'Customer', 'Items', 'Total', 'Date', 'Status'].map(
                  (header) => (
                    <th
                      key={header}
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#6d7175',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        backgroundColor: '#f6f6f7',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f1f1f1' }}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} style={{ padding: '14px 16px' }}>
                        <div
                          style={{
                            height: '14px',
                            backgroundColor: '#f1f1f1',
                            borderRadius: '4px',
                            width: j === 1 ? '120px' : j === 4 ? '80px' : '60px',
                            animation: 'pulse 1.5s ease-in-out infinite',
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : drafts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: '64px 16px',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#c4c9cc"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                      <p
                        style={{
                          fontSize: '14px',
                          color: '#6d7175',
                          margin: 0,
                        }}
                      >
                        No draft orders yet
                      </p>
                      <p
                        style={{
                          fontSize: '13px',
                          color: '#c4c9cc',
                          margin: 0,
                        }}
                      >
                        Create a draft to build an order manually
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                drafts.map((draft) => (
                  <tr
                    key={draft._id}
                    onMouseEnter={() => setHoveredRow(draft._id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      borderBottom: '1px solid #f1f1f1',
                      backgroundColor:
                        hoveredRow === draft._id ? '#f6f6f7' : '#ffffff',
                      transition: 'background-color 0.12s ease',
                      cursor: 'pointer',
                    }}
                  >
                    {/* Order number */}
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#303030',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {draft.orderNumber}
                    </td>

                    {/* Customer */}
                    <td style={{ padding: '14px 16px' }}>
                      {draft.customer ? (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '14px',
                              color: '#303030',
                              fontWeight: 500,
                            }}
                          >
                            {draft.customer.name}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6d7175' }}>
                            {draft.customer.email}
                          </span>
                        </div>
                      ) : (
                        <span
                          style={{
                            fontSize: '13px',
                            color: '#6d7175',
                            fontStyle: 'italic',
                          }}
                        >
                          No customer
                        </span>
                      )}
                    </td>

                    {/* Items */}
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '14px',
                        color: '#303030',
                      }}
                    >
                      <div
                        style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}
                      >
                        {draft.items?.slice(0, 2).map((item: any, idx: number) => (
                          <span
                            key={idx}
                            style={{ fontSize: '13px', color: '#303030' }}
                          >
                            {item.qty} &times; {item.name}
                          </span>
                        ))}
                        {draft.items?.length > 2 && (
                          <span style={{ fontSize: '12px', color: '#6d7175' }}>
                            +{draft.items.length - 2} more
                          </span>
                        )}
                        {(!draft.items || draft.items.length === 0) && (
                          <span style={{ fontSize: '13px', color: '#6d7175' }}>
                            No items
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Total */}
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#303030',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      ${Number(draft.total ?? 0).toFixed(2)}
                    </td>

                    {/* Date */}
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: '#6d7175',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {draft.createdAt
                        ? new Date(draft.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge status={draft.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {!loading && drafts.length > 0 && (
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #e1e3e5',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '13px', color: '#6d7175' }}>
              {drafts.length} draft order{drafts.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}

'use client';

import { useState, useEffect, useMemo } from 'react';
import { getInventory } from '@/lib/api';

type InventoryStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

interface InventoryItem {
  _id: string;
  title: string;
  sku: string;
  vendor: string;
  stock: number;
  committed: number;
  incoming: number;
  status: InventoryStatus;
}

const FALLBACK_DATA: InventoryItem[] = [
  { _id: '1', title: 'Classic White Tee', sku: 'CWT-001', vendor: 'Basics Co.', stock: 120, committed: Math.round(120 * 0.1), incoming: 0, status: 'in_stock' },
  { _id: '2', title: 'Slim Fit Jeans', sku: 'SFJ-002', vendor: 'Denim House', stock: 8, committed: Math.round(8 * 0.1), incoming: 0, status: 'low_stock' },
  { _id: '3', title: 'Leather Sneakers', sku: 'LSN-003', vendor: 'Footwear Ltd.', stock: 0, committed: 0, incoming: 0, status: 'out_of_stock' },
  { _id: '4', title: 'Wool Overcoat', sku: 'WOC-004', vendor: 'Outerwear Inc.', stock: 34, committed: Math.round(34 * 0.1), incoming: 0, status: 'in_stock' },
  { _id: '5', title: 'Canvas Backpack', sku: 'CBP-005', vendor: 'Carry Goods', stock: 6, committed: Math.round(6 * 0.1), incoming: 0, status: 'low_stock' },
  { _id: '6', title: 'Running Shorts', sku: 'RSH-006', vendor: 'Activewear Co.', stock: 55, committed: Math.round(55 * 0.1), incoming: 0, status: 'in_stock' },
  { _id: '7', title: 'Knit Beanie', sku: 'KBN-007', vendor: 'Accessories Hub', stock: 0, committed: 0, incoming: 0, status: 'out_of_stock' },
  { _id: '8', title: 'Linen Shirt', sku: 'LSH-008', vendor: 'Basics Co.', stock: 19, committed: Math.round(19 * 0.1), incoming: 0, status: 'in_stock' },
  { _id: '9', title: 'Yoga Pants', sku: 'YPT-009', vendor: 'Activewear Co.', stock: 7, committed: Math.round(7 * 0.1), incoming: 0, status: 'low_stock' },
  { _id: '10', title: 'Suede Loafers', sku: 'SLF-010', vendor: 'Footwear Ltd.', stock: 42, committed: Math.round(42 * 0.1), incoming: 0, status: 'in_stock' },
  { _id: '11', title: 'Denim Jacket', sku: 'DJK-011', vendor: 'Denim House', stock: 0, committed: 0, incoming: 0, status: 'out_of_stock' },
  { _id: '12', title: 'Silk Scarf', sku: 'SSC-012', vendor: 'Accessories Hub', stock: 15, committed: Math.round(15 * 0.1), incoming: 0, status: 'in_stock' },
];

type FilterTab = 'all' | InventoryStatus;

const STATUS_LABELS: Record<InventoryStatus, string> = {
  in_stock: 'In stock',
  low_stock: 'Low stock',
  out_of_stock: 'Out of stock',
};

const STATUS_STYLES: Record<InventoryStatus, { bg: string; color: string }> = {
  in_stock: { bg: '#e3f9f3', color: '#007a5c' },
  low_stock: { bg: '#fff3cd', color: '#856404' },
  out_of_stock: { bg: '#ffe5e5', color: '#d82c0d' },
};

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getInventory();
        const arr = (res as any).data;
        setItems(Array.isArray(arr) && arr.length > 0 ? arr : FALLBACK_DATA);
      } catch {
        setItems(FALLBACK_DATA);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase()) ||
        item.vendor.toLowerCase().includes(search.toLowerCase());
      const matchesTab = activeTab === 'all' || item.status === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [items, search, activeTab]);

  const tabCounts = useMemo(() => {
    return {
      all: items.length,
      in_stock: items.filter((i) => i.status === 'in_stock').length,
      low_stock: items.filter((i) => i.status === 'low_stock').length,
      out_of_stock: items.filter((i) => i.status === 'out_of_stock').length,
    };
  }, [items]);

  const startEdit = (item: InventoryItem) => {
    setEditingId(item._id);
    setEditValue(String(item.stock));
  };

  const commitEdit = (id: string) => {
    const parsed = parseInt(editValue, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      setItems((prev) =>
        prev.map((item) => {
          if (item._id !== id) return item;
          const newStock = parsed;
          const newCommitted = Math.round(newStock * 0.1);
          let newStatus: InventoryStatus = 'in_stock';
          if (newStock === 0) newStatus = 'out_of_stock';
          else if (newStock <= 10) newStatus = 'low_stock';
          return { ...item, stock: newStock, committed: newCommitted, status: newStatus };
        })
      );
    }
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'in_stock', label: 'In stock' },
    { key: 'low_stock', label: 'Low stock' },
    { key: 'out_of_stock', label: 'Out of stock' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f6f6f7', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#303030', letterSpacing: '-0.01em' }}>
            Inventory
          </h1>
          <div style={{ position: 'relative', width: 280 }}>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="#8c9196"
              strokeWidth="1.8"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, pointerEvents: 'none' }}
            >
              <circle cx="9" cy="9" r="5.5" />
              <path d="M14 14l3 3" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search products, SKUs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                paddingLeft: 34,
                paddingRight: 12,
                paddingTop: 7,
                paddingBottom: 7,
                fontSize: 13,
                color: '#303030',
                backgroundColor: '#fff',
                border: '1px solid #e1e3e5',
                borderRadius: 6,
                outline: 'none',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#303030'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(48,48,48,0.08)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#e1e3e5'; e.currentTarget.style.boxShadow = 'none'; }}
            />
          </div>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #e1e3e5', borderRadius: 8, overflow: 'hidden' }}>

          {/* Filter tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #e1e3e5', paddingLeft: 16, gap: 0 }}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '12px 14px',
                  fontSize: 13,
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  color: activeTab === tab.key ? '#303030' : '#6d7175',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.key ? '2px solid #303030' : '2px solid transparent',
                  marginBottom: -1,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.15s',
                }}
              >
                {tab.label}
                <span style={{
                  marginLeft: 6,
                  fontSize: 11,
                  fontWeight: 500,
                  color: activeTab === tab.key ? '#303030' : '#8c9196',
                  backgroundColor: activeTab === tab.key ? '#f1f1f1' : '#f6f6f7',
                  borderRadius: 10,
                  padding: '1px 6px',
                }}>
                  {tabCounts[tab.key]}
                </span>
              </button>
            ))}
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ backgroundColor: '#f6f6f7' }}>
                  {['Product', 'SKU', 'Vendor', 'On hand', 'Committed', 'Incoming', 'Available'].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '10px 16px',
                        textAlign: col === 'Product' || col === 'SKU' || col === 'Vendor' ? 'left' : 'right',
                        fontWeight: 500,
                        color: '#6d7175',
                        fontSize: 12,
                        letterSpacing: '0.02em',
                        whiteSpace: 'nowrap',
                        borderBottom: '1px solid #e1e3e5',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '40px 16px', textAlign: 'center', color: '#8c9196', fontSize: 13 }}>
                      Loading inventory...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '40px 16px', textAlign: 'center', color: '#8c9196', fontSize: 13 }}>
                      No products match your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => {
                    const available = item.stock - item.committed;
                    const statusStyle = STATUS_STYLES[item.status];
                    const isEditing = editingId === item._id;
                    const isLast = idx === filtered.length - 1;

                    return (
                      <tr
                        key={item._id}
                        style={{ borderBottom: isLast ? 'none' : '1px solid #e1e3e5', transition: 'background 0.1s' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = '#f9fafb'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = ''; }}
                      >
                        {/* Product */}
                        <td style={{ padding: '12px 16px', color: '#303030', fontWeight: 500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span>{item.title}</span>
                            <span style={{
                              display: 'inline-block',
                              fontSize: 11,
                              fontWeight: 500,
                              padding: '2px 7px',
                              borderRadius: 4,
                              backgroundColor: statusStyle.bg,
                              color: statusStyle.color,
                              whiteSpace: 'nowrap',
                            }}>
                              {STATUS_LABELS[item.status]}
                            </span>
                          </div>
                        </td>

                        {/* SKU */}
                        <td style={{ padding: '12px 16px', color: '#6d7175', fontFamily: 'ui-monospace, "SF Mono", Consolas, monospace', fontSize: 12 }}>
                          {item.sku}
                        </td>

                        {/* Vendor */}
                        <td style={{ padding: '12px 16px', color: '#6d7175' }}>
                          {item.vendor}
                        </td>

                        {/* On hand — inline editable */}
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={editValue}
                              autoFocus
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => commitEdit(item._id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitEdit(item._id);
                                if (e.key === 'Escape') cancelEdit();
                              }}
                              style={{
                                width: 72,
                                padding: '4px 8px',
                                fontSize: 13,
                                color: '#303030',
                                backgroundColor: '#fff',
                                border: '1px solid #303030',
                                borderRadius: 4,
                                outline: 'none',
                                textAlign: 'right',
                                fontVariantNumeric: 'tabular-nums',
                                boxShadow: '0 0 0 2px rgba(48,48,48,0.1)',
                              }}
                            />
                          ) : (
                            <button
                              onClick={() => startEdit(item)}
                              title="Click to edit"
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: 4,
                                cursor: 'pointer',
                                color: '#303030',
                                fontWeight: 500,
                                fontSize: 13,
                                fontVariantNumeric: 'tabular-nums',
                                textDecoration: 'underline',
                                textDecorationStyle: 'dotted',
                                textDecorationColor: '#8c9196',
                                textUnderlineOffset: 2,
                                transition: 'background 0.1s',
                              }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#f1f1f1'; }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
                            >
                              {item.stock}
                            </button>
                          )}
                        </td>

                        {/* Committed */}
                        <td style={{ padding: '12px 16px', textAlign: 'right', color: '#6d7175', fontVariantNumeric: 'tabular-nums' }}>
                          {item.committed}
                        </td>

                        {/* Incoming */}
                        <td style={{ padding: '12px 16px', textAlign: 'right', color: '#6d7175', fontVariantNumeric: 'tabular-nums' }}>
                          {item.incoming}
                        </td>

                        {/* Available */}
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500, fontVariantNumeric: 'tabular-nums', color: available <= 0 ? '#d82c0d' : '#303030' }}>
                          {available}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer count */}
          {!loading && filtered.length > 0 && (
            <div style={{ padding: '10px 16px', borderTop: '1px solid #e1e3e5', fontSize: 12, color: '#8c9196' }}>
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

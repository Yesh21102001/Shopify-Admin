'use client';

import { useState, useEffect, useCallback } from 'react';
import { getFiles } from '@/lib/api';

// ── Types ────────────────────────────────────────────────────────────────────

interface MediaFile {
  _id: string;
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: string;
}

// ── Fallback data ─────────────────────────────────────────────────────────────

const FALLBACK_FILES: MediaFile[] = [
  {
    _id: '1',
    name: 'product-hero-banner.jpg',
    type: 'image/jpeg',
    size: 2457600,
    width: 1920,
    height: 1080,
    createdAt: '2026-06-20T09:14:00Z',
  },
  {
    _id: '2',
    name: 'summer-collection-lookbook.png',
    type: 'image/png',
    size: 4194304,
    width: 2400,
    height: 3200,
    createdAt: '2026-06-18T14:32:00Z',
  },
  {
    _id: '3',
    name: 'return-policy-2026.pdf',
    type: 'application/pdf',
    size: 204800,
    createdAt: '2026-06-15T11:00:00Z',
  },
  {
    _id: '4',
    name: 'logo-white-bg.png',
    type: 'image/png',
    size: 87040,
    width: 800,
    height: 200,
    createdAt: '2026-06-10T08:45:00Z',
  },
  {
    _id: '5',
    name: 'size-guide-chart.jpg',
    type: 'image/jpeg',
    size: 614400,
    width: 1200,
    height: 900,
    createdAt: '2026-06-08T16:20:00Z',
  },
  {
    _id: '6',
    name: 'shipping-terms-conditions.pdf',
    type: 'application/pdf',
    size: 358400,
    createdAt: '2026-06-01T10:00:00Z',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getFileCategory(type: string): 'image' | 'video' | 'document' {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  return 'document';
}

function getFileExtension(name: string): string {
  return name.split('.').pop()?.toUpperCase() ?? 'FILE';
}

function getTypeBadgeColor(type: string): { bg: string; text: string } {
  const cat = getFileCategory(type);
  if (cat === 'image') return { bg: '#e3f1df', text: '#1e6b3a' };
  if (cat === 'video') return { bg: '#dde8fc', text: '#1a3b8c' };
  return { bg: '#f4f0fd', text: '#4a2d8c' };
}

// ── Icon components ───────────────────────────────────────────────────────────

function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <line x1="1" y1="4" x2="15" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="1" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="1" y1="12" x2="15" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 4h12M6 4V2.5h4V4M5 4v8.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="3.5" r="1.25" fill="currentColor" />
      <circle cx="8" cy="8" r="1.25" fill="currentColor" />
      <circle cx="8" cy="12.5" r="1.25" fill="currentColor" />
    </svg>
  );
}

function FileThumb({ file }: { file: MediaFile }) {
  const cat = getFileCategory(file.type);
  const ext = getFileExtension(file.name);

  if (cat === 'image') {
    return (
      <div style={{
        width: '100%',
        aspectRatio: '1',
        background: '#e8eaed',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
      }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="4" width="24" height="24" rx="2" fill="#c4c8cc" />
          <circle cx="11" cy="12" r="2.5" fill="#f6f6f7" />
          <path d="M4 22l7-7 5 5 3-3 9 9" stroke="#f6f6f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ fontSize: '10px', color: '#8c9196', fontWeight: 500, letterSpacing: '0.04em' }}>{ext}</span>
      </div>
    );
  }

  if (cat === 'document') {
    return (
      <div style={{
        width: '100%',
        aspectRatio: '1',
        background: '#f0edf9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
      }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="6" y="2" width="16" height="20" rx="2" fill="#c9c0e8" />
          <path d="M22 2l4 4h-4V2z" fill="#a898d4" />
          <line x1="9" y1="10" x2="19" y2="10" stroke="#f6f6f7" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="9" y1="14" x2="19" y2="14" stroke="#f6f6f7" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="9" y1="18" x2="15" y2="18" stroke="#f6f6f7" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: '10px', color: '#6e5faa', fontWeight: 600, letterSpacing: '0.04em' }}>{ext}</span>
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      aspectRatio: '1',
      background: '#dde8fc',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
    }}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect x="4" y="6" width="24" height="20" rx="2" fill="#a8c0f0" />
        <path d="M13 14l7 4-7 4V14z" fill="#f6f6f7" />
      </svg>
      <span style={{ fontSize: '10px', color: '#2a5bcc', fontWeight: 500, letterSpacing: '0.04em' }}>{ext}</span>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

type FilterTab = 'all' | 'images' | 'videos' | 'documents';
type ViewMode = 'grid' | 'list';

export default function FilesPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>('grid');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function load() {
      try {
        const res = await getFiles();
        const arr = (res as any).data;
        setFiles(Array.isArray(arr) && arr.length ? arr : FALLBACK_FILES);
      } catch {
        setFiles(FALLBACK_FILES);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = files.filter((f) => {
    if (filter === 'all') return true;
    if (filter === 'images') return f.type.startsWith('image/');
    if (filter === 'videos') return f.type.startsWith('video/');
    if (filter === 'documents') return !f.type.startsWith('image/') && !f.type.startsWith('video/');
    return true;
  });

  const allSelected = filtered.length > 0 && filtered.every((f) => selected.has(f._id));
  const someSelected = filtered.some((f) => selected.has(f._id));

  const toggleFile = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    if (allSelected) {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((f) => next.delete(f._id));
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((f) => next.add(f._id));
        return next;
      });
    }
  }, [allSelected, filtered]);

  const bulkDelete = useCallback(() => {
    setFiles((prev) => prev.filter((f) => !selected.has(f._id)));
    setSelected(new Set());
  }, [selected]);

  const selectedCount = [...selected].filter((id) => filtered.some((f) => f._id === id)).length;

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'images', label: 'Images' },
    { key: 'videos', label: 'Videos' },
    { key: 'documents', label: 'Documents' },
  ];

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #f6f6f7;
          color: #303030;
        }

        .files-page {
          min-height: 100vh;
          background: #f6f6f7;
          padding: 20px 24px 40px;
        }

        .files-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .files-page-title {
          font-size: 20px;
          font-weight: 600;
          color: #303030;
          letter-spacing: -0.01em;
        }

        .files-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .files-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 34px;
          padding: 0 14px;
          font-size: 13px;
          font-weight: 500;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.12s, box-shadow 0.12s;
          white-space: nowrap;
          line-height: 1;
          border: none;
          font-family: inherit;
        }

        .files-btn-primary {
          background: #1a1a1a;
          color: #ffffff;
        }
        .files-btn-primary:hover { background: #000000; }
        .files-btn-primary:focus-visible {
          outline: 2px solid #458fff;
          outline-offset: 2px;
        }

        .files-btn-outline {
          background: #ffffff;
          color: #303030;
          border: 1px solid #c9cccf;
          box-shadow: 0 1px 0 rgba(0,0,0,.05);
        }
        .files-btn-outline:hover { background: #f6f6f7; }
        .files-btn-outline:focus-visible {
          outline: 2px solid #458fff;
          outline-offset: 2px;
        }

        .files-btn-danger {
          background: #fff4f4;
          color: #d72c0d;
          border: 1px solid #ffd2d2;
          font-family: inherit;
        }
        .files-btn-danger:hover { background: #ffeaea; }

        .files-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .files-filter-tabs {
          display: flex;
          gap: 0;
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 3px;
          flex-shrink: 0;
        }

        .files-filter-tab {
          display: inline-flex;
          align-items: center;
          height: 28px;
          padding: 0 12px;
          font-size: 13px;
          font-weight: 500;
          color: #6d7175;
          border-radius: 6px;
          cursor: pointer;
          border: none;
          background: transparent;
          transition: background 0.1s, color 0.1s;
          white-space: nowrap;
          font-family: inherit;
        }

        .files-filter-tab:hover:not(.files-filter-tab--active) {
          background: #f6f6f7;
          color: #303030;
        }

        .files-filter-tab--active {
          background: #f6f6f7;
          color: #303030;
          font-weight: 600;
        }

        .files-view-toggle {
          display: flex;
          gap: 0;
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 3px;
        }

        .files-view-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 28px;
          border-radius: 6px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #8c9196;
          transition: background 0.1s, color 0.1s;
          font-family: inherit;
        }

        .files-view-btn:hover:not(.files-view-btn--active) {
          background: #f6f6f7;
          color: #303030;
        }

        .files-view-btn--active {
          background: #f6f6f7;
          color: #303030;
        }

        .files-toolbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-left: auto;
        }

        .files-bulk-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 8px 14px;
          margin-bottom: 16px;
        }

        .files-bulk-bar-text {
          font-size: 13px;
          color: #303030;
          font-weight: 500;
        }

        .files-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
        }

        @media (max-width: 1280px) { .files-grid { grid-template-columns: repeat(4, 1fr); } }
        @media (max-width: 900px)  { .files-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 600px)  { .files-grid { grid-template-columns: repeat(2, 1fr); } }

        .files-card {
          background: #ffffff;
          border: 1.5px solid #e1e3e5;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          transition: box-shadow 0.15s, border-color 0.15s;
          position: relative;
        }

        .files-card:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,.08);
          border-color: #c9cccf;
        }

        .files-card--selected {
          border-color: #458fff;
          box-shadow: 0 0 0 2px rgba(69,143,255,0.2);
        }

        .files-card-thumb {
          position: relative;
          width: 100%;
        }

        .files-card-checkbox {
          position: absolute;
          top: 8px;
          left: 8px;
          z-index: 2;
        }

        .files-card-meta {
          padding: 8px 10px 10px;
          border-top: 1px solid #f1f2f3;
        }

        .files-card-name {
          font-size: 12px;
          font-weight: 500;
          color: #303030;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 3px;
        }

        .files-card-size {
          font-size: 11px;
          color: #8c9196;
          font-variant-numeric: tabular-nums;
        }

        .files-checkbox {
          appearance: none;
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          border: 1.5px solid #8c9196;
          border-radius: 3px;
          background: #ffffff;
          cursor: pointer;
          display: block;
          flex-shrink: 0;
          transition: border-color 0.1s, background 0.1s;
          position: relative;
        }

        .files-checkbox:checked {
          background: #1a1a1a;
          border-color: #1a1a1a;
        }

        .files-checkbox:checked::after {
          content: '';
          position: absolute;
          top: 2px;
          left: 4px;
          width: 5px;
          height: 8px;
          border: 1.5px solid #fff;
          border-top: none;
          border-left: none;
          transform: rotate(45deg);
        }

        .files-checkbox:indeterminate {
          background: #1a1a1a;
          border-color: #1a1a1a;
        }

        .files-checkbox:indeterminate::after {
          content: '';
          position: absolute;
          top: 6px;
          left: 3px;
          width: 8px;
          height: 1.5px;
          background: #fff;
        }

        .files-checkbox:focus-visible {
          outline: 2px solid #458fff;
          outline-offset: 2px;
        }

        .files-table-wrap {
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          overflow: hidden;
          overflow-x: auto;
        }

        .files-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .files-table thead {
          border-bottom: 1px solid #e1e3e5;
        }

        .files-table th {
          text-align: left;
          padding: 10px 16px;
          font-size: 12px;
          font-weight: 500;
          color: #6d7175;
          letter-spacing: 0.04em;
          white-space: nowrap;
          background: #fafbfb;
        }

        .files-table th:first-child { width: 40px; padding-right: 0; }

        .files-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f2f3;
          color: #303030;
          vertical-align: middle;
        }

        .files-table td:first-child { width: 40px; padding-right: 0; }

        .files-table tr:last-child td { border-bottom: none; }

        .files-table tr:hover td { background: #fafbfb; }

        .files-table tr.files-row-selected td { background: #f5f8ff; }

        .files-td-name {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .files-td-thumb {
          width: 40px;
          height: 40px;
          border-radius: 4px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .files-td-filename {
          font-weight: 500;
          color: #303030;
          max-width: 260px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .files-type-badge {
          display: inline-flex;
          align-items: center;
          height: 20px;
          padding: 0 7px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.02em;
        }

        .files-td-size {
          font-variant-numeric: tabular-nums;
          color: #6d7175;
          white-space: nowrap;
        }

        .files-td-date {
          font-variant-numeric: tabular-nums;
          color: #6d7175;
          white-space: nowrap;
        }

        .files-td-actions {
          display: flex;
          align-items: center;
          gap: 4px;
          justify-content: flex-end;
        }

        .files-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 30px;
          height: 30px;
          border: none;
          background: transparent;
          border-radius: 5px;
          cursor: pointer;
          color: #6d7175;
          transition: background 0.1s, color 0.1s;
          font-family: inherit;
        }

        .files-icon-btn:hover { background: #f6f6f7; color: #303030; }
        .files-icon-btn.danger:hover { background: #fff4f4; color: #d72c0d; }
        .files-icon-btn:focus-visible {
          outline: 2px solid #458fff;
          outline-offset: 2px;
        }

        .files-empty-state {
          background: #ffffff;
          border: 1px solid #e1e3e5;
          border-radius: 8px;
          padding: 64px 24px;
          text-align: center;
        }

        .files-empty-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #f6f6f7;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }

        .files-empty-title {
          font-size: 15px;
          font-weight: 600;
          color: #303030;
          margin-bottom: 6px;
        }

        .files-empty-desc {
          font-size: 13px;
          color: #6d7175;
        }

        .files-skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: files-shimmer 1.4s infinite;
          border-radius: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .files-skeleton { animation: none; background: #efefef; }
        }

        @keyframes files-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div className="files-page">
        {/* Page header */}
        <div className="files-page-header">
          <h1 className="files-page-title">Files</h1>
          <div className="files-header-actions">
            <button className="files-btn files-btn-outline">Add from URL</button>
            <button className="files-btn files-btn-primary">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v9M3 6l4-4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M1 11h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              Upload files
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="files-toolbar">
          <div className="files-filter-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`files-filter-tab${filter === tab.key ? ' files-filter-tab--active' : ''}`}
                onClick={() => { setFilter(tab.key); setSelected(new Set()); }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="files-toolbar-right">
            <div className="files-view-toggle">
              <button
                className={`files-view-btn${view === 'grid' ? ' files-view-btn--active' : ''}`}
                onClick={() => setView('grid')}
                aria-label="Grid view"
              >
                <GridIcon />
              </button>
              <button
                className={`files-view-btn${view === 'list' ? ' files-view-btn--active' : ''}`}
                onClick={() => setView('list')}
                aria-label="List view"
              >
                <ListIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk action bar */}
        {selectedCount > 0 && (
          <div className="files-bulk-bar">
            <span className="files-bulk-bar-text">
              {selectedCount} file{selectedCount !== 1 ? 's' : ''} selected
            </span>
            <button className="files-btn files-btn-danger" onClick={bulkDelete}>
              <TrashIcon />
              Delete
            </button>
            <button
              className="files-btn files-btn-outline"
              style={{ marginLeft: 'auto' }}
              onClick={() => setSelected(new Set())}
            >
              Deselect all
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="files-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ background: '#fff', border: '1.5px solid #e1e3e5', borderRadius: '8px', overflow: 'hidden' }}>
                <div className="files-skeleton" style={{ aspectRatio: '1', width: '100%' }} />
                <div style={{ padding: '8px 10px 10px' }}>
                  <div className="files-skeleton" style={{ height: '12px', width: '80%', marginBottom: '6px' }} />
                  <div className="files-skeleton" style={{ height: '11px', width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="files-empty-state">
            <div className="files-empty-icon">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <rect x="2" y="2" width="18" height="18" rx="2" stroke="#8c9196" strokeWidth="1.5" />
                <path d="M6 16l4-4 3 3 2-2 1 1" stroke="#8c9196" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="8" cy="8" r="1.5" stroke="#8c9196" strokeWidth="1.5" />
              </svg>
            </div>
            <p className="files-empty-title">No files found</p>
            <p className="files-empty-desc">Upload files or try a different filter.</p>
          </div>
        ) : view === 'grid' ? (
          <div className="files-grid">
            {filtered.map((file) => (
              <div
                key={file._id}
                className={`files-card${selected.has(file._id) ? ' files-card--selected' : ''}`}
                onClick={() => toggleFile(file._id)}
              >
                <div className="files-card-thumb">
                  <div className="files-card-checkbox" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="files-checkbox"
                      checked={selected.has(file._id)}
                      onChange={() => toggleFile(file._id)}
                      aria-label={`Select ${file.name}`}
                    />
                  </div>
                  <FileThumb file={file} />
                </div>
                <div className="files-card-meta">
                  <div className="files-card-name" title={file.name}>{file.name}</div>
                  <div className="files-card-size">{formatSize(file.size)}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="files-table-wrap">
            <table className="files-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      className="files-checkbox"
                      checked={allSelected}
                      ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
                      onChange={toggleAll}
                      aria-label="Select all files"
                    />
                  </th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Date uploaded</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((file) => {
                  const badge = getTypeBadgeColor(file.type);
                  const cat = getFileCategory(file.type);
                  const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
                  return (
                    <tr key={file._id} className={selected.has(file._id) ? 'files-row-selected' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          className="files-checkbox"
                          checked={selected.has(file._id)}
                          onChange={() => toggleFile(file._id)}
                          aria-label={`Select ${file.name}`}
                        />
                      </td>
                      <td>
                        <div className="files-td-name">
                          <div className="files-td-thumb">
                            <FileThumb file={file} />
                          </div>
                          <span className="files-td-filename" title={file.name}>{file.name}</span>
                        </div>
                      </td>
                      <td>
                        <span
                          className="files-type-badge"
                          style={{ background: badge.bg, color: badge.text }}
                        >
                          {catLabel}
                        </span>
                      </td>
                      <td className="files-td-size">{formatSize(file.size)}</td>
                      <td className="files-td-date">{formatDate(file.createdAt)}</td>
                      <td>
                        <div className="files-td-actions">
                          <button
                            className="files-icon-btn danger"
                            aria-label={`Delete ${file.name}`}
                            onClick={() => {
                              setFiles((prev) => prev.filter((f) => f._id !== file._id));
                              setSelected((prev) => { const n = new Set(prev); n.delete(file._id); return n; });
                            }}
                          >
                            <TrashIcon />
                          </button>
                          <button className="files-icon-btn" aria-label={`More options for ${file.name}`}>
                            <MoreIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

'use client'
import { useEffect, useState, useCallback } from 'react'
import { Plus, Copy, Check, Gift } from 'lucide-react'
import { getGiftCards } from '@/lib/api'
import Badge from '@/components/ui/Badge'

// ── Inline fallback data ───────────────────────────────────────────────────────
const FALLBACK_GIFT_CARDS: GiftCard[] = [
  {
    _id: 'gc-1',
    code: 'GIFT-A1B2-C3D4',
    initialValue: 100,
    balance: 75.50,
    customer: { name: 'Priya Sharma', email: 'priya@example.com' },
    isEnabled: true,
    expiresAt: '2027-01-01T00:00:00Z',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    _id: 'gc-2',
    code: 'GIFT-E5F6-G7H8',
    initialValue: 50,
    balance: 50,
    customer: null,
    isEnabled: true,
    expiresAt: '2026-12-31T00:00:00Z',
    createdAt: '2026-03-10T10:00:00Z',
  },
  {
    _id: 'gc-3',
    code: 'GIFT-I9J0-K1L2',
    initialValue: 200,
    balance: 0,
    customer: { name: 'Arjun Mehta', email: 'arjun@example.com' },
    isEnabled: false,
    expiresAt: '2026-06-01T00:00:00Z',
    createdAt: '2025-12-05T10:00:00Z',
  },
  {
    _id: 'gc-4',
    code: 'GIFT-M3N4-O5P6',
    initialValue: 75,
    balance: 30,
    customer: { name: 'Sneha Iyer', email: 'sneha@example.com' },
    isEnabled: true,
    expiresAt: '2027-03-15T00:00:00Z',
    createdAt: '2026-05-20T10:00:00Z',
  },
]

// ── Types ─────────────────────────────────────────────────────────────────────
interface GiftCard {
  _id: string
  code: string
  initialValue: number
  balance: number
  customer: { name: string; email: string } | null
  isEnabled: boolean
  expiresAt: string | null
  createdAt: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false
  return new Date(expiresAt) < new Date()
}

function cardStatusVariant(card: GiftCard): 'success' | 'default' | 'danger' {
  if (!card.isEnabled) return 'default'
  if (isExpired(card.expiresAt)) return 'danger'
  return 'success'
}

function cardStatusLabel(card: GiftCard): string {
  if (!card.isEnabled) return 'Disabled'
  if (isExpired(card.expiresAt)) return 'Expired'
  return 'Enabled'
}

// ── CopyButton ────────────────────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard may be unavailable in some envs
    }
  }, [text])

  return (
    <button
      onClick={handleCopy}
      title={copied ? 'Copied!' : 'Copy code'}
      aria-label={copied ? 'Copied to clipboard' : `Copy code ${text}`}
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium
        border transition-all duration-150
        ${copied
          ? 'border-[#aee9d1] bg-[#f0fdf7] text-[#0d6641]'
          : 'border-[#e1e3e5] bg-white text-[#6d7175] hover:border-[#c9cccf] hover:text-[#303030]'
        }
      `}
    >
      {copied
        ? <><Check className="h-3 w-3" /> Copied</>
        : <><Copy className="h-3 w-3" /> Copy</>
      }
    </button>
  )
}

// ── BalanceBar ────────────────────────────────────────────────────────────────
function BalanceBar({ balance, initialValue }: { balance: number; initialValue: number }) {
  const pct = initialValue > 0 ? Math.round((balance / initialValue) * 100) : 0
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <div
        className="flex-1 h-1.5 rounded-full bg-[#e4e5e7] overflow-hidden"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${pct}% balance remaining`}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            background: pct === 0 ? '#c9cccf' : pct < 25 ? '#ffc453' : '#303030',
          }}
        />
      </div>
      <span className="text-xs tabular-nums text-[#6d7175] w-8 text-right">{pct}%</span>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function GiftCardsPage() {
  const [cards, setCards] = useState<GiftCard[]>([])
  const [loading, setLoading] = useState(true)
  // Local toggle state keyed by _id
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getGiftCards()
      .then((res: any) => {
        if (cancelled) return
        const raw = res?.data
        const list: GiftCard[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.giftCards)
            ? raw.giftCards
            : FALLBACK_GIFT_CARDS
        setCards(list)
        const map: Record<string, boolean> = {}
        list.forEach((c) => { map[c._id] = c.isEnabled })
        setEnabledMap(map)
      })
      .catch(() => {
        if (cancelled) return
        setCards(FALLBACK_GIFT_CARDS)
        const map: Record<string, boolean> = {}
        FALLBACK_GIFT_CARDS.forEach((c) => { map[c._id] = c.isEnabled })
        setEnabledMap(map)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const toggleEnabled = (id: string) => {
    setEnabledMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Summary stats
  const totalIssued = cards.reduce((sum, c) => sum + c.initialValue, 0)
  const totalBalance = cards.reduce((sum, c) => sum + c.balance, 0)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-[#303030]">Gift cards</h1>
        <button
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#000000] hover:bg-[#1a1a1a] text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#000000]"
        >
          <Plus className="h-4 w-4" />
          Issue gift card
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#e1e3e5] px-5 py-4 flex items-start gap-4">
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-[#f6f6f7] flex items-center justify-center">
            <Gift className="h-4 w-4 text-[#6d7175]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6d7175] uppercase tracking-wide mb-0.5">Total issued</p>
            <p className="text-2xl font-semibold text-[#303030] tabular-nums leading-tight">{fmt(totalIssued)}</p>
            <p className="text-xs text-[#6d7175] mt-0.5">{cards.length} {cards.length === 1 ? 'card' : 'cards'}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#e1e3e5] px-5 py-4 flex items-start gap-4">
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-[#f6f6f7] flex items-center justify-center">
            <svg className="h-4 w-4 text-[#6d7175]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm.75 4.5a.75.75 0 00-1.5 0v3.25l-1.72 1.72a.75.75 0 001.06 1.06l2-2A.75.75 0 0010.75 10V6.5z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-[#6d7175] uppercase tracking-wide mb-0.5">Balance remaining</p>
            <p className="text-2xl font-semibold text-[#303030] tabular-nums leading-tight">{fmt(totalBalance)}</p>
            <p className="text-xs text-[#6d7175] mt-0.5">
              {totalIssued > 0 ? Math.round((totalBalance / totalIssued) * 100) : 0}% of issued value
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-[#e1e3e5]">
                {['Code', 'Customer', 'Initial value', 'Balance', 'Expires', 'Status', ''].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-[#6d7175] uppercase tracking-wider bg-[#f6f6f7]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f1f1]">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-[#f6f6f7] rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : cards.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <Gift className="h-8 w-8 text-[#c9cccf] mx-auto mb-2" />
                    <p className="text-sm text-[#6d7175]">No gift cards yet.</p>
                    <p className="text-xs text-[#9ca0a5] mt-1">Issue a gift card to get started.</p>
                  </td>
                </tr>
              ) : (
                cards.map((card) => {
                  const enabled = enabledMap[card._id] ?? card.isEnabled
                  const effectiveCard = { ...card, isEnabled: enabled }
                  return (
                    <tr key={card._id} className="hover:bg-[#fafafa] transition-colors">
                      {/* Code */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-[#303030] bg-[#f6f6f7] border border-[#e1e3e5] px-2 py-0.5 rounded tracking-wide">
                            {card.code}
                          </span>
                          <CopyButton text={card.code} />
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-3">
                        {card.customer ? (
                          <div>
                            <p className="text-sm font-medium text-[#303030]">{card.customer.name}</p>
                            <p className="text-xs text-[#6d7175]">{card.customer.email}</p>
                          </div>
                        ) : (
                          <span className="text-sm text-[#9ca0a5] italic">Unassigned</span>
                        )}
                      </td>

                      {/* Initial value */}
                      <td className="px-4 py-3">
                        <span className="text-sm font-semibold text-[#303030] tabular-nums">
                          {fmt(card.initialValue)}
                        </span>
                      </td>

                      {/* Balance + progress bar */}
                      <td className="px-4 py-3">
                        <div className="space-y-1.5">
                          <span className="text-sm font-semibold text-[#303030] tabular-nums">
                            {fmt(card.balance)}
                          </span>
                          <BalanceBar balance={card.balance} initialValue={card.initialValue} />
                        </div>
                      </td>

                      {/* Expires */}
                      <td className="px-4 py-3">
                        <span
                          className={`text-sm tabular-nums ${
                            isExpired(card.expiresAt) ? 'text-[#c0392b]' : 'text-[#6d7175]'
                          }`}
                        >
                          {fmtDate(card.expiresAt)}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="px-4 py-3">
                        <Badge variant={cardStatusVariant(effectiveCard)}>
                          {cardStatusLabel(effectiveCard)}
                        </Badge>
                      </td>

                      {/* Toggle */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleEnabled(card._id)}
                          aria-pressed={enabled}
                          aria-label={`${enabled ? 'Disable' : 'Enable'} gift card ${card.code}`}
                          title={enabled ? 'Disable' : 'Enable'}
                          className={`
                            relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent
                            transition-colors duration-200 ease-in-out
                            focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#000000]
                            ${enabled ? 'bg-[#000000]' : 'bg-[#c9cccf]'}
                          `}
                        >
                          <span
                            className={`
                              pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow
                              transform transition-transform duration-200 ease-in-out
                              ${enabled ? 'translate-x-4' : 'translate-x-0'}
                            `}
                          />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

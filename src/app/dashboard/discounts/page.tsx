'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getDiscounts, deleteDiscount } from '@/lib/api'
import Badge from '@/components/ui/Badge'

function discountStatusVariant(d: any): any {
  if (!d.isActive) return 'default'
  if (d.expiresAt && new Date(d.expiresAt) < new Date()) return 'danger'
  return 'success'
}

function discountStatusLabel(d: any): string {
  if (!d.isActive) return 'Inactive'
  if (d.expiresAt && new Date(d.expiresAt) < new Date()) return 'Expired'
  return 'Active'
}

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getDiscounts()
      const d = res.data
      setDiscounts(Array.isArray(d) ? d : d?.discounts ?? [])
    } catch {
      setDiscounts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this discount?')) return
    await deleteDiscount(id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Discounts</h1>
        <Link
          href="/dashboard/discounts/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#000000] hover:bg-[#1a1a1a] text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create discount
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['Code', 'Type', 'Value', 'Status', 'Used', 'Min. Order', 'Expires', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : discounts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400">
                  No discounts yet.{' '}
                  <Link href="/dashboard/discounts/new" className="text-[#000000] hover:underline">Create your first discount</Link>
                </td>
              </tr>
            ) : (
              discounts.map((d) => (
                <tr key={d._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                      {d.code}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 capitalize">
                    {d.discountType ?? d.type ?? 'percentage'}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                    {(d.discountType ?? d.type) === 'fixed' || (d.discountType ?? d.type) === 'fixed_amount'
                      ? `$${Number(d.value ?? d.discountAmount ?? 0).toFixed(2)}`
                      : `${d.value ?? d.discountPercent ?? 0}%`}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={discountStatusVariant(d)}>{discountStatusLabel(d)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {d.usedCount ?? d.timesUsed ?? 0}
                    {d.maxUses ? ` / ${d.maxUses}` : ''}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {d.minOrderAmount ?? d.minPurchase ? `$${Number(d.minOrderAmount ?? d.minPurchase).toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {d.expiresAt ?? d.endDate
                      ? new Date(d.expiresAt ?? d.endDate).toLocaleDateString()
                      : 'No expiry'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/dashboard/discounts/${d._id}`} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button onClick={() => handleDelete(d._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}

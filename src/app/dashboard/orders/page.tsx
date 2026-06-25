'use client'
import { useEffect, useState } from 'react'
import { Search, Download, Eye, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { getOrders, deleteOrder } from '@/lib/api'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import clsx from 'clsx'

const STATUSES = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled']

function statusVariant(s: string): any {
  const map: any = { pending: 'warning', processing: 'info', shipped: 'purple', delivered: 'success', cancelled: 'danger' }
  return map[s?.toLowerCase()] ?? 'default'
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const perPage = 15

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this order? This cannot be undone.')) return
    await deleteOrder(id)
    load()
  }

  const load = async () => {
    setLoading(true)
    try {
      const res = await getOrders({ page, limit: perPage, status: activeTab !== 'all' ? activeTab : undefined, search: search || undefined })
      const d = res.data
      const list = Array.isArray(d) ? d : d?.orders ?? []
      const count = d?.total ?? d?.count ?? list.length
      setOrders(list)
      setFiltered(list)
      setTotal(count)
    } catch {
      setOrders([])
      setFiltered([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page, activeTab])

  useEffect(() => {
    const timer = setTimeout(() => { if (page === 1) load(); else setPage(1) }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const counts: Record<string, number> = {}
  STATUSES.forEach((s) => { counts[s] = s === 'all' ? total : 0 })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Orders</h1>
        <button className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setActiveTab(s); setPage(1) }}
            className={clsx(
              'px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
              activeTab === s
                ? 'border-[#000000] text-[#000000]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-[#e1e3e5]">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order # or customer…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Order', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Fulfillment', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400">No orders found</td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-[#000000]">
                        #{order.orderNumber ?? order._id?.slice(-6).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order.user?.name ?? order.shippingAddress?.name ?? 'Guest'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order.orderItems?.length ?? order.items?.length ?? 0}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      ${Number(order.totalPrice ?? order.total ?? 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={order.isPaid || order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                        {order.isPaid || order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(order.status)}>
                        {order.status ?? 'pending'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link href={`/dashboard/orders/${order._id}`} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button onClick={() => handleDelete(order._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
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

        {total > perPage && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total} orders
            </p>
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(total / perPage)}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  )
}

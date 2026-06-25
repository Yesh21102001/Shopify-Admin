'use client'
import { useEffect, useState } from 'react'
import { getAnalyticsOverview, getRevenueData, getTopProducts } from '@/lib/api'
import RevenueChart from '@/components/charts/RevenueChart'
import OrdersStatusChart from '@/components/charts/OrdersStatusChart'
import SalesChart from '@/components/charts/SalesChart'

const FALLBACK_REVENUE = [
  { month: 'Jan', revenue: 42000 },
  { month: 'Feb', revenue: 51000 },
  { month: 'Mar', revenue: 47000 },
  { month: 'Apr', revenue: 63000 },
  { month: 'May', revenue: 58000 },
  { month: 'Jun', revenue: 71000 },
  { month: 'Jul', revenue: 82000 },
  { month: 'Aug', revenue: 76000 },
  { month: 'Sep', revenue: 89000 },
  { month: 'Oct', revenue: 95000 },
  { month: 'Nov', revenue: 110000 },
  { month: 'Dec', revenue: 128000 },
]

const FALLBACK_STATUS = [
  { status: 'delivered', count: 0 },
  { status: 'pending', count: 0 },
  { status: 'processing', count: 0 },
  { status: 'shipped', count: 0 },
  { status: 'cancelled', count: 0 },
]

const FALLBACK_SALES: { collection: string; sales: number }[] = []

const MEDALS: Record<number, string> = { 0: '🥇', 1: '🥈', 2: '🥉' }

export default function AnalyticsPage() {
  const [revenueData, setRevenueData] = useState(FALLBACK_REVENUE)
  const [statusData, setStatusData] = useState(FALLBACK_STATUS)
  const [salesData, setSalesData] = useState<{ collection: string; sales: number }[]>(FALLBACK_SALES)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [ovRes, rvRes, tpRes] = await Promise.allSettled([
          getAnalyticsOverview(),
          getRevenueData(),
          getTopProducts(),
        ])

        if (ovRes.status === 'fulfilled') {
          const d = ovRes.value.data
          // Build status data from overview if available
          const statusSummary = d?.ordersByStatus ?? d?.statusSummary
          if (statusSummary) {
            const mapped = Object.entries(statusSummary).map(([status, count]) => ({ status, count: Number(count) }))
            if (mapped.length > 0) setStatusData(mapped)
          }
          // Sales by collection
          const byCollection = d?.salesByCollection ?? d?.collections
          if (byCollection) {
            const mapped = Object.entries(byCollection).map(([collection, sales]) => ({ collection, sales: Number(sales) }))
            if (mapped.length > 0) setSalesData(mapped)
          }
        }

        if (rvRes.status === 'fulfilled') {
          const d = rvRes.value.data
          if (Array.isArray(d)) setRevenueData(d)
          else if (d?.monthly) setRevenueData(d.monthly)
        }

        if (tpRes.status === 'fulfilled') {
          const d = tpRes.value.data
          setTopProducts(Array.isArray(d) ? d : d?.products ?? [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Analytics</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
            <span className="text-gray-400 text-sm">to</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
          </div>
        </div>
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-6">Revenue Over Time</h2>
        <RevenueChart data={revenueData} />
      </div>

      {/* Two charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#e1e3e5] p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Orders by Status</h2>
          <OrdersStatusChart data={statusData} />
        </div>
        <div className="bg-white rounded-xl border border-[#e1e3e5] p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Sales by Collection</h2>
          {salesData.length === 0 ? (
            <div className="flex items-center justify-center h-52 text-gray-400 text-sm">
              No collection data available
            </div>
          ) : (
            <SalesChart data={salesData} />
          )}
        </div>
      </div>

      {/* Top 10 products */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Top Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Rank', 'Product', 'Units Sold', 'Revenue'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {topProducts.length === 0 && !loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-400">No product data available</td>
                </tr>
              ) : (
                topProducts.slice(0, 10).map((p, i) => (
                  <tr key={p._id ?? i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3">
                      <span className="text-lg">{MEDALS[i] ?? `#${i + 1}`}</span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] || p.product?.images?.[0] ? (
                          <img src={p.images?.[0] ?? p.product?.images?.[0]} alt="" className="w-8 h-8 rounded object-cover bg-gray-100 flex-shrink-0" />
                        ) : (
                          <div className="w-8 h-8 rounded bg-gray-100 flex-shrink-0" />
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {p.name ?? p.title ?? p.product?.name ?? 'Product'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-700">
                      {(p.unitsSold ?? p.sold ?? 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                      ${Number(p.revenue ?? p.totalRevenue ?? 0).toLocaleString()}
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

'use client'
import { useEffect, useState } from 'react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import RevenueChart from '@/components/charts/RevenueChart'
import Badge from '@/components/ui/Badge'
import { getAnalyticsOverview, getRevenueData, getTopProducts, getOrders } from '@/lib/api'
import Link from 'next/link'

const FALLBACK_REVENUE = [
  { month: 'Jan', revenue: 42000 }, { month: 'Feb', revenue: 51000 },
  { month: 'Mar', revenue: 47000 }, { month: 'Apr', revenue: 63000 },
  { month: 'May', revenue: 58000 }, { month: 'Jun', revenue: 71000 },
  { month: 'Jul', revenue: 82000 }, { month: 'Aug', revenue: 76000 },
  { month: 'Sep', revenue: 89000 }, { month: 'Oct', revenue: 95000 },
  { month: 'Nov', revenue: 110000 }, { month: 'Dec', revenue: 128000 },
]

function statusVariant(s: string): any {
  const m: any = { delivered: 'success', pending: 'warning', cancelled: 'danger', processing: 'info', shipped: 'purple' }
  return m[s?.toLowerCase()] ?? 'default'
}

function StatTile({ title, value, change, prefix = '' }: { title: string; value: number; change: number; prefix?: string }) {
  const up = change >= 0
  return (
    <div className="bg-white rounded-xl p-5" style={{ border: '1px solid #e1e3e5' }}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium" style={{ color: '#6d7175' }}>{title}</p>
        <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded"
          style={{ background: up ? '#f4f4f4' : '#fff4f4', color: up ? '#000000' : '#d82c0d' }}>
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(change)}%
        </span>
      </div>
      <p className="text-2xl font-bold tracking-tight" style={{ color: '#303030' }}>
        {prefix}{value.toLocaleString()}
      </p>
      <p className="text-xs mt-1" style={{ color: '#8c9196' }}>vs last month</p>
    </div>
  )
}

export default function OverviewPage() {
  const [overview, setOverview] = useState<any>(null)
  const [revenueData, setRevenueData] = useState(FALLBACK_REVENUE)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [period, setPeriod] = useState<'7d' | '30d' | '12m'>('12m')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [ovRes, rvRes, tpRes, orRes] = await Promise.allSettled([
          getAnalyticsOverview(), getRevenueData(), getTopProducts(),
          getOrders({ limit: 5, page: 1 }),
        ])
        if (ovRes.status === 'fulfilled') setOverview(ovRes.value.data)
        if (rvRes.status === 'fulfilled') {
          const d = rvRes.value.data
          if (Array.isArray(d)) setRevenueData(d)
        }
        if (tpRes.status === 'fulfilled') {
          const d = tpRes.value.data
          setTopProducts(Array.isArray(d) ? d : [])
        }
        if (orRes.status === 'fulfilled') {
          const d = orRes.value.data
          setRecentOrders(Array.isArray(d) ? d.slice(0, 5) : [])
        }
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const ov = overview ?? {}
  const chartData = period === '7d' ? revenueData.slice(-2) : period === '30d' ? revenueData.slice(-4) : revenueData

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: '#303030' }}>Home</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6d7175' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#f6f6f7', border: '1px solid #e1e3e5' }}>
          {(['7d', '30d', '12m'] as const).map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={period === p
                ? { background: '#fff', color: '#303030', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
                : { color: '#6d7175' }}>
              {p === '7d' ? '7 days' : p === '30d' ? '30 days' : '12 months'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile title="Total sales" value={ov.totalRevenue ?? 128540} change={12.5} prefix="$" />
        <StatTile title="Orders" value={ov.totalOrders ?? 8} change={8.3} />
        <StatTile title="Customers" value={ov.totalCustomers ?? 8} change={15.2} />
        <StatTile title="Avg. order value" value={Math.round(ov.avgOrderValue ?? 128)} change={3.1} prefix="$" />
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-xl p-6" style={{ border: '1px solid #e1e3e5' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: '#303030' }}>Total sales</h2>
            <p className="text-2xl font-bold mt-0.5" style={{ color: '#303030' }}>
              ${(ov.totalRevenue ?? 128540).toLocaleString()}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-full"
            style={{ background: '#f4f4f4', color: '#000000' }}>
            <ArrowUpRight className="h-3.5 w-3.5" />12.5% vs last period
          </span>
        </div>
        <RevenueChart data={chartData} />
      </div>

      {/* Recent orders + Top products */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

        <div className="xl:col-span-3 bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #e1e3e5' }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #e1e3e5' }}>
            <h2 className="text-sm font-semibold" style={{ color: '#303030' }}>Recent orders</h2>
            <Link href="/dashboard/orders" className="text-xs font-medium" style={{ color: '#000000' }}>View all →</Link>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid #e1e3e5', background: '#f9fafb' }}>
                {['Order', 'Customer', 'Status', 'Total'].map(h => (
                  <th key={h} className="px-5 py-2.5 text-left text-xs font-semibold uppercase tracking-wide" style={{ color: '#6d7175' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f6f6f7' }}>
                  {Array.from({ length: 4 }).map((_, j) => (
                    <td key={j} className="px-5 py-3.5">
                      <div className="h-4 rounded animate-pulse" style={{ background: '#f6f6f7' }} />
                    </td>
                  ))}
                </tr>
              )) : recentOrders.map((order, i) => (
                <tr key={order._id ?? i} style={{ borderBottom: '1px solid #f6f6f7' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f9fafb'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td className="px-5 py-3.5">
                    <Link href={`/dashboard/orders/${order._id}`}
                      className="text-sm font-semibold" style={{ color: '#000000' }}>
                      #{order.orderNumber}
                    </Link>
                    <p className="text-xs mt-0.5" style={{ color: '#8c9196' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-sm" style={{ color: '#303030' }}>{order.user?.name ?? 'Guest'}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: '#303030' }}>
                    ${Number(order.totalPrice ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="xl:col-span-2 bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #e1e3e5' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid #e1e3e5' }}>
            <h2 className="text-sm font-semibold" style={{ color: '#303030' }}>Top products</h2>
          </div>
          <div>
            {topProducts.slice(0, 6).map((p, i) => (
              <div key={p._id ?? i} className="flex items-center gap-3 px-5 py-3.5 transition-colors"
                style={{ borderBottom: i < 5 ? '1px solid #f6f6f7' : 'none' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f9fafb'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                <span className="w-5 text-xs font-semibold flex-shrink-0" style={{ color: '#6d7175' }}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: '#303030' }}>{p.title ?? p.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#8c9196' }}>{p.unitsSold?.toLocaleString()} units</p>
                </div>
                <p className="text-sm font-semibold flex-shrink-0" style={{ color: '#303030' }}>
                  ${Number(p.revenue ?? 0).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

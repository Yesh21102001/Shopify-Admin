'use client'
import { useEffect, useState } from 'react'
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react'
import StatsCard from '@/components/ui/StatsCard'
import RevenueChart from '@/components/charts/RevenueChart'
import Badge from '@/components/ui/Badge'
import { getAnalyticsOverview, getRevenueData, getTopProducts, getOrders } from '@/lib/api'
import Link from 'next/link'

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

function getStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'default' {
  switch (status?.toLowerCase()) {
    case 'delivered': return 'success'
    case 'pending': return 'warning'
    case 'cancelled': return 'danger'
    case 'processing': return 'info'
    case 'shipped': return 'purple'
    default: return 'default'
  }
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
          getAnalyticsOverview(),
          getRevenueData(),
          getTopProducts(),
          getOrders({ limit: 5, page: 1 }),
        ])
        if (ovRes.status === 'fulfilled') setOverview(ovRes.value.data)
        if (rvRes.status === 'fulfilled') {
          const d = rvRes.value.data
          if (Array.isArray(d)) setRevenueData(d)
          else if (d?.monthly) setRevenueData(d.monthly)
        }
        if (tpRes.status === 'fulfilled') {
          const d = tpRes.value.data
          setTopProducts(Array.isArray(d) ? d : d?.products ?? [])
        }
        if (orRes.status === 'fulfilled') {
          const d = orRes.value.data
          setRecentOrders(Array.isArray(d) ? d.slice(0, 5) : d?.orders?.slice(0, 5) ?? [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = {
    revenue: overview?.totalRevenue ?? overview?.revenue ?? 0,
    orders: overview?.totalOrders ?? overview?.orders ?? 0,
    customers: overview?.totalCustomers ?? overview?.customers ?? 0,
    avgOrder: overview?.avgOrderValue ?? (overview?.totalRevenue && overview?.totalOrders ? (overview.totalRevenue / overview.totalOrders) : 0),
  }

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={`$${Number(stats.revenue).toLocaleString()}`}
          trend={12}
          icon={<DollarSign className="h-5 w-5 text-[#000000]" />}
          color="bg-[#f4f4f4]"
        />
        <StatsCard
          title="Total Orders"
          value={Number(stats.orders).toLocaleString()}
          trend={8}
          icon={<ShoppingBag className="h-5 w-5 text-amber-600" />}
          color="bg-amber-50"
        />
        <StatsCard
          title="Total Customers"
          value={Number(stats.customers).toLocaleString()}
          trend={5}
          icon={<Users className="h-5 w-5 text-emerald-600" />}
          color="bg-emerald-50"
        />
        <StatsCard
          title="Avg. Order Value"
          value={`$${Number(stats.avgOrder).toFixed(2)}`}
          trend={3}
          icon={<TrendingUp className="h-5 w-5 text-blue-600" />}
          color="bg-blue-50"
        />
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-gray-900">Revenue Overview</h2>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(['7d', '30d', '12m'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {p === '7d' ? '7 days' : p === '30d' ? '30 days' : '12 months'}
              </button>
            ))}
          </div>
        </div>
        <RevenueChart data={
          period === '7d' ? revenueData.slice(-1) :
          period === '30d' ? revenueData.slice(-2) :
          revenueData
        } />
      </div>

      {/* Recent orders + Top products */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Recent orders */}
        <div className="xl:col-span-3 bg-white rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/dashboard/orders" className="text-sm text-[#000000] hover:text-[#1a1a1a] font-medium">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Order</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-400">No orders yet</td>
                  </tr>
                ) : (
                  recentOrders.map((order, i) => (
                    <tr key={order._id ?? i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3">
                        <Link href={`/dashboard/orders/${order._id}`} className="text-sm font-medium text-[#000000] hover:text-[#1a1a1a]">
                          #{order.orderNumber ?? order._id?.slice(-6).toUpperCase()}
                        </Link>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {order.user?.name ?? order.shippingAddress?.name ?? 'Guest'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(order.status)}>
                          {order.status ?? 'pending'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        ${Number(order.totalPrice ?? order.total ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top products */}
        <div className="xl:col-span-2 bg-white rounded-xl">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Top Products</h2>
          </div>
          <div className="p-4 space-y-3">
            {topProducts.length === 0 && !loading ? (
              <p className="text-sm text-gray-400 text-center py-8">No data available</p>
            ) : (
              topProducts.slice(0, 8).map((product, i) => (
                <div key={product._id ?? i} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    i === 0 ? 'bg-amber-100 text-amber-700' :
                    i === 1 ? 'bg-gray-100 text-gray-600' :
                    i === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-gray-50 text-gray-500'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product.name ?? product.title ?? product.product?.name ?? 'Product'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {product.unitsSold ?? product.sold ?? 0} units sold
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 flex-shrink-0">
                    ${Number(product.revenue ?? product.totalRevenue ?? 0).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

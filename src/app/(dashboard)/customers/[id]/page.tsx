'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, DollarSign, Calendar } from 'lucide-react'
import { getCustomer } from '@/lib/api'
import Badge from '@/components/ui/Badge'
import Link from 'next/link'

function statusVariant(s: string): any {
  const map: any = { pending: 'warning', processing: 'info', shipped: 'purple', delivered: 'success', cancelled: 'danger' }
  return map[s?.toLowerCase()] ?? 'default'
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [customer, setCustomer] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCustomer(id)
      .then((res) => setCustomer(res.data?.user ?? res.data))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#e1e3e5] p-6">
            <div className="h-4 bg-gray-100 rounded animate-pulse mb-3 w-1/3" />
            <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
          </div>
        ))}
      </div>
    )
  }

  if (!customer) {
    return <div className="text-center py-16 text-gray-400">Customer not found</div>
  }

  const initials = (customer.name ?? customer.email ?? '?').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
  const orders: any[] = customer.orders ?? []
  const address = customer.shippingAddress ?? customer.address ?? {}

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">{customer.name ?? 'Customer'}</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: overview + orders */}
        <div className="xl:col-span-2 space-y-5">
          {/* Overview card */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 bg-[#f0f0f0] text-[#000000] rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
                {initials}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900">{customer.name ?? 'No name'}</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{customer.email ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span>{customer.phone ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span>Joined {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '—'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-[#e1e3e5] p-4 flex items-center gap-3">
              <div className="p-2.5 bg-[#f4f4f4] rounded-xl">
                <ShoppingBag className="h-5 w-5 text-[#000000]" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Orders</p>
                <p className="text-xl font-bold text-gray-900">{customer.orderCount ?? orders.length ?? 0}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#e1e3e5] p-4 flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 rounded-xl">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Spent</p>
                <p className="text-xl font-bold text-gray-900">${Number(customer.totalSpent ?? 0).toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#e1e3e5] p-4 flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 rounded-xl">
                <ShoppingBag className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Last Order</p>
                <p className="text-sm font-semibold text-gray-900">
                  {customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Orders table */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">Order History</h3>
            </div>
            {orders.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-gray-400">No orders yet</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Order', 'Date', 'Status', 'Total'].map((h) => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map((order: any) => (
                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3">
                        <Link href={`/dashboard/orders/${order._id}`} className="text-sm font-medium text-[#000000] hover:text-[#1a1a1a]">
                          #{order.orderNumber ?? order._id?.slice(-6).toUpperCase()}
                        </Link>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant={statusVariant(order.status)}>{order.status ?? 'pending'}</Badge>
                      </td>
                      <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                        ${Number(order.totalPrice ?? order.total ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right: address */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Default Address</h3>
            </div>
            {address.address || address.street ? (
              <div className="text-sm text-gray-600 space-y-0.5">
                {customer.name && <p className="font-medium text-gray-900">{customer.name}</p>}
                {(address.address || address.street) && <p>{address.address ?? address.street}</p>}
                {(address.city || address.postalCode || address.zip) && (
                  <p>{[address.city, address.postalCode ?? address.zip].filter(Boolean).join(', ')}</p>
                )}
                {address.country && <p>{address.country}</p>}
                {address.phone && <p className="mt-1 text-gray-500">{address.phone}</p>}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No address on file</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

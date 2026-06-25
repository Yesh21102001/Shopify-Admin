'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, MapPin, CreditCard, User, Clock, Trash2 } from 'lucide-react'
import { getOrder, updateOrderStatus, deleteOrder } from '@/lib/api'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

function statusVariant(s: string): any {
  const map: any = { pending: 'warning', processing: 'info', shipped: 'purple', delivered: 'success', cancelled: 'danger' }
  return map[s?.toLowerCase()] ?? 'default'
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [newStatus, setNewStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getOrder(id)
      .then((res) => {
        const d = res.data?.order ?? res.data
        setOrder(d)
        setNewStatus(d?.status ?? 'pending')
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this order? This cannot be undone.')) return
    setDeleting(true)
    await deleteOrder(id)
    router.push('/dashboard/orders')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateOrderStatus(id, { status: newStatus })
      setOrder((prev: any) => ({ ...prev, status: newStatus }))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#e1e3e5] p-6">
            <div className="h-4 bg-gray-100 rounded animate-pulse mb-3 w-1/3" />
            <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
          </div>
        ))}
      </div>
    )
  }

  if (!order) {
    return <div className="text-center py-16 text-gray-400">Order not found</div>
  }

  const items = order.orderItems ?? order.items ?? []
  const shipping = order.shippingAddress ?? {}

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">
              Order #{order.orderNumber ?? id.slice(-6).toUpperCase()}
            </h1>
            <Badge variant={statusVariant(order.status)}>{order.status ?? 'pending'}</Badge>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000] capitalize"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
          <Button onClick={handleSave} loading={saving} size="sm">
            {saved ? 'Saved!' : 'Save'}
          </Button>
          <button onClick={handleDelete} disabled={deleting}
            className="inline-flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50">
            <Trash2 className="h-4 w-4" />
            {deleting ? 'Deleting…' : 'Delete order'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: items + summary */}
        <div className="xl:col-span-2 space-y-5">
          {/* Items */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Order Items ({items.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Product</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Price</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item: any, i: number) => (
                    <tr key={i}>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300 text-xs">IMG</div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.name ?? item.product?.name}</p>
                            {item.variant && <p className="text-xs text-gray-400">{item.variant}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-center">{item.qty ?? item.quantity ?? 1}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-right">
                        ${Number(item.price ?? 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        ${(Number(item.price ?? 0) * Number(item.qty ?? item.quantity ?? 1)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <div className="border-t border-gray-100 px-6 py-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${Number(order.itemsPrice ?? order.subtotal ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span>${Number(order.shippingPrice ?? order.shipping ?? 0).toFixed(2)}</span>
              </div>
              {(order.taxPrice || order.tax) && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax</span>
                  <span>${Number(order.taxPrice ?? order.tax ?? 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-100 pt-2">
                <span>Total</span>
                <span>${Number(order.totalPrice ?? order.total ?? 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: customer, shipping, payment, timeline */}
        <div className="space-y-4">
          {/* Customer */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center gap-2 mb-3">
              <User className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Customer</h3>
            </div>
            <p className="text-sm font-medium text-gray-900">
              {order.user?.name ?? shipping.name ?? 'Guest'}
            </p>
            {order.user?.email && (
              <p className="text-sm text-gray-500">{order.user.email}</p>
            )}
            {order.user?.phone && (
              <p className="text-sm text-gray-500">{order.user.phone}</p>
            )}
          </div>

          {/* Shipping */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Shipping Address</h3>
            </div>
            <div className="text-sm text-gray-600 space-y-0.5">
              {shipping.name && <p className="font-medium text-gray-900">{shipping.name}</p>}
              {shipping.address && <p>{shipping.address}</p>}
              {(shipping.city || shipping.postalCode) && (
                <p>{[shipping.city, shipping.postalCode].filter(Boolean).join(', ')}</p>
              )}
              {shipping.country && <p>{shipping.country}</p>}
              {!shipping.address && <p className="text-gray-400">No address on file</p>}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Payment</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{order.paymentMethod ?? 'N/A'}</span>
              <Badge variant={order.isPaid || order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                {order.isPaid || order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
              </Badge>
            </div>
            {order.paidAt && (
              <p className="text-xs text-gray-400 mt-1">
                Paid {new Date(order.paidAt).toLocaleString()}
              </p>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Timeline</h3>
            </div>
            <div className="space-y-3">
              {order.createdAt && (
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-[#000000] rounded-full mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">Order placed</p>
                    <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              )}
              {order.paidAt && (
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">Payment confirmed</p>
                    <p className="text-xs text-gray-400">{new Date(order.paidAt).toLocaleString()}</p>
                  </div>
                </div>
              )}
              {order.deliveredAt && (
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">Delivered</p>
                    <p className="text-xs text-gray-400">{new Date(order.deliveredAt).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

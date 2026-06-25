'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Pencil, Trash2, Eye } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { getCustomers, updateCustomer, deleteCustomer } from '@/lib/api'
import Pagination from '@/components/ui/Pagination'
import Modal from '@/components/ui/Modal'

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [editCustomer, setEditCustomer] = useState<any>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const perPage = 15

  const { register, handleSubmit, setValue } = useForm<{ name: string; email: string; phone: string }>()

  const load = async () => {
    setLoading(true)
    try {
      const res = await getCustomers({ page, limit: perPage, search: search || undefined })
      const d = res.data
      const list = Array.isArray(d) ? d : d?.users ?? d?.customers ?? []
      setCustomers(list)
      setTotal(d?.total ?? d?.count ?? list.length)
    } catch {
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page])

  useEffect(() => {
    const t = setTimeout(() => { if (page === 1) load(); else setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [search])

  const handleEdit = async (data: { name: string; email: string; phone: string }) => {
    if (!editCustomer) return
    await updateCustomer(editCustomer._id, data)
    setEditCustomer(null)
    load()
  }

  const handleDelete = async (id: string) => {
    await deleteCustomer(id)
    setDeleteId(null)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Customers</h1>
        <span className="text-sm text-gray-500">{total} total</span>
      </div>

      <div className="bg-white rounded-xl border border-[#e1e3e5]">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email…"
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
                {['Customer', 'Email', 'Phone', 'Location', 'Orders', 'Total Spent', 'Joined', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400">No customers found</td>
                </tr>
              ) : (
                customers.map((c) => {
                  const initials = (c.name ?? c.email ?? '?').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                  const location = [c.city, c.country].filter(Boolean).join(', ') || c.address?.city || '—'
                  return (
                    <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#f0f0f0] text-[#000000] rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {initials}
                          </div>
                          <Link href={`/dashboard/customers/${c._id}`} className="text-sm font-medium text-gray-900 hover:text-[#000000] transition-colors">
                            {c.name ?? 'No name'}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{c.email ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{c.phone ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{location}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{c.orderCount ?? c.orders?.length ?? 0}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        ${Number(c.totalSpent ?? c.totalOrders ?? 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Link href={`/dashboard/customers/${c._id}`} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button onClick={() => { setEditCustomer(c); setValue('name', c.name ?? ''); setValue('email', c.email ?? ''); setValue('phone', c.phone ?? '') }} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeleteId(c._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {total > perPage && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}
            </p>
            <Pagination currentPage={page} totalPages={Math.ceil(total / perPage)} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal open={!!editCustomer} onClose={() => setEditCustomer(null)} title="Edit customer" size="md">
        <form onSubmit={handleSubmit(handleEdit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              {...register('name')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="text"
              {...register('phone')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditCustomer(null)} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-black rounded-lg hover:bg-gray-800 transition-colors">
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete customer" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Are you sure you want to delete this customer? This action cannot be undone.</p>
          <div className="flex items-center justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button onClick={() => deleteId && handleDelete(deleteId)} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import { getProducts, deleteProduct } from '@/lib/api'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import clsx from 'clsx'

const TABS = ['all', 'active', 'draft', 'archived']

function statusVariant(s: string): any {
  const map: any = { active: 'success', draft: 'warning', archived: 'default' }
  return map[s?.toLowerCase()] ?? 'default'
}

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const perPage = 15

  const load = async () => {
    setLoading(true)
    try {
      const res = await getProducts({
        page,
        limit: perPage,
        status: tab !== 'all' ? tab : undefined,
        search: search || undefined,
      })
      const d = res.data
      const list = Array.isArray(d) ? d : d?.products ?? []
      setProducts(list)
      setTotal(d?.total ?? d?.count ?? list.length)
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page, tab])
  useEffect(() => {
    const t = setTimeout(() => { if (page === 1) load(); else setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [search])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return
    await deleteProduct(id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Products</h1>
        <Link
          href="/dashboard/products/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#000000] hover:bg-[#1a1a1a] text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add product
        </Link>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(1) }}
            className={clsx(
              'px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
              tab === t ? 'border-[#000000] text-[#000000]' : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#e1e3e5]">
        <div className="p-4 border-b border-gray-100 flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products…"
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
                {['', 'Product', 'Status', 'Inventory', 'Type', 'Price', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">
                    No products found.{' '}
                    <Link href="/dashboard/products/new" className="text-[#000000] hover:underline">Add your first product</Link>
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 w-12">
                      {p.images?.[0] ? (
                        <img src={p.images[0]?.url ?? p.images[0]} alt={p.title ?? p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300 text-xs">IMG</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{p.title ?? p.name}</p>
                      {p.vendor && <p className="text-xs text-gray-400">{p.vendor}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(p.status)}>{p.status ?? 'active'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {p.variants?.reduce((s: number, v: any) => s + (v.stock ?? 0), 0) ?? p.countInStock ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{p.type ?? p.category ?? '—'}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      ${Number(p.variants?.[0]?.price ?? p.price ?? 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/dashboard/products/${p._id}`} className="p-1.5 text-gray-400 hover:text-[#000000] hover:bg-[#f4f4f4] rounded-lg transition-colors">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
              Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}
            </p>
            <Pagination currentPage={page} totalPages={Math.ceil(total / perPage)} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  )
}

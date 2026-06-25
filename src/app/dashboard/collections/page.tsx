'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getCollections, deleteCollection } from '@/lib/api'
import Badge from '@/components/ui/Badge'

export default function CollectionsPage() {
  const [collections, setCollections] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getCollections()
      const d = res.data
      setCollections(Array.isArray(d) ? d : d?.collections ?? [])
    } catch {
      setCollections([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this collection?')) return
    await deleteCollection(id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Collections</h1>
        <Link
          href="/dashboard/collections/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#000000] hover:bg-[#1a1a1a] text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add collection
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['', 'Title', 'Products', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : collections.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                  No collections yet.{' '}
                  <Link href="/dashboard/collections/new" className="text-[#000000] hover:underline">Create your first collection</Link>
                </td>
              </tr>
            ) : (
              collections.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 w-12">
                    {c.image ? (
                      <img src={c.image} alt={c.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center text-indigo-400 text-xs font-bold">
                        {(c.name ?? c.title ?? '?')[0].toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{c.name ?? c.title}</p>
                    {c.description && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{c.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {c.products?.length ?? c.productCount ?? 0} products
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={c.isActive || c.status === 'active' ? 'success' : 'default'}>
                      {c.isActive || c.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/collections/${c._id}`} className="p-1.5 text-gray-400 hover:text-[#000000] hover:bg-[#f4f4f4] rounded-lg transition-colors">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button onClick={() => handleDelete(c._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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

'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getCmsPages, deleteCmsPage } from '@/lib/api'
import Badge from '@/components/ui/Badge'

interface CmsPage {
  _id: string
  title: string
  handle: string
  status: 'published' | 'draft'
  updatedAt: string
}

export default function PagesPage() {
  const [pages, setPages] = useState<CmsPage[]>([])
  const [loading, setLoading] = useState(true)

  const FALLBACK: CmsPage[] = [
    { _id: '1', title: 'About Us', handle: 'about-us', status: 'published', updatedAt: '2026-06-20T10:30:00Z' },
    { _id: '2', title: 'FAQ', handle: 'faq', status: 'published', updatedAt: '2026-06-18T14:15:00Z' },
    { _id: '3', title: 'Contact Us', handle: 'contact-us', status: 'published', updatedAt: '2026-06-17T09:00:00Z' },
    { _id: '4', title: 'Privacy Policy', handle: 'privacy-policy', status: 'published', updatedAt: '2026-06-10T16:45:00Z' },
    { _id: '5', title: 'Return Policy', handle: 'return-policy', status: 'published', updatedAt: '2026-06-08T11:20:00Z' },
    { _id: '6', title: 'Terms of Service', handle: 'terms-of-service', status: 'published', updatedAt: '2026-06-05T08:00:00Z' },
    { _id: '7', title: 'Wholesale Program', handle: 'wholesale-program', status: 'draft', updatedAt: '2026-06-22T13:00:00Z' },
  ]

  const load = async () => {
    setLoading(true)
    try {
      const res = await getCmsPages()
      const arr = (res as any).data
      setPages(Array.isArray(arr) && arr.length > 0 ? arr : FALLBACK)
    } catch {
      setPages(FALLBACK)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!confirm('Delete this page? This cannot be undone.')) return
    await deleteCmsPage(id)
    setPages(prev => prev.filter(p => p._id !== id))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Pages</h1>
        <Link href="/dashboard/pages/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-black hover:bg-gray-900 text-white rounded-lg text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" />
          Add page
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Handle</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Last saved</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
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
              ) : pages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                    No pages yet.{' '}
                    <Link href="/dashboard/pages/new" className="text-black hover:underline">Create your first page</Link>
                  </td>
                </tr>
              ) : (
                pages.map(page => (
                  <tr key={page._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/pages/${page._id}`} className="text-sm font-medium text-gray-900 hover:text-black hover:underline">
                        {page.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-xs font-mono text-gray-500">{page.handle}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={page.status === 'published' ? 'success' : 'default'}>
                        {page.status === 'published' ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-sm text-gray-500">
                      {new Date(page.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link href={`/dashboard/pages/${page._id}`}
                          className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button onClick={(e) => handleDelete(page._id, e)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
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

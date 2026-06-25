'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getBlogPosts, deleteBlogPost } from '@/lib/api'
import Badge from '@/components/ui/Badge'

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getBlogPosts()
      const d = res.data
      setPosts(Array.isArray(d) ? d : d?.posts ?? [])
    } catch {
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return
    await deleteBlogPost(id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Blog Posts</h1>
        <Link
          href="/dashboard/blog/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#000000] hover:bg-[#1a1a1a] text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          New post
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['Title', 'Status', 'Author', 'Published', 'Actions'].map((h) => (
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
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                  No posts yet.{' '}
                  <Link href="/dashboard/blog/new" className="text-[#000000] hover:underline">Write your first post</Link>
                </td>
              </tr>
            ) : (
              posts.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.featuredImage && (
                        <img src={p.featuredImage} alt={p.title} className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{p.title}</p>
                        {p.excerpt && <p className="text-xs text-gray-400 truncate max-w-sm">{p.excerpt}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === 'published' ? 'success' : 'default'}>
                      {p.status ?? 'draft'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.author?.name ?? p.author ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {p.publishedAt ?? p.createdAt
                      ? new Date(p.publishedAt ?? p.createdAt).toLocaleDateString()
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/blog/${p._id}`} className="p-1.5 text-gray-400 hover:text-[#000000] hover:bg-[#f4f4f4] rounded-lg transition-colors">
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
      </div>
    </div>
  )
}

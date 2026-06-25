'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, X, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { getCollection, updateCollection, deleteCollection, getProducts } from '@/lib/api'
import Button from '@/components/ui/Button'

export default function EditCollectionPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { name: '', description: '', isActive: true }
  })

  useEffect(() => {
    Promise.all([
      getCollection(id),
      getProducts({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([cRes, pRes]) => {
      const c = cRes.data?.collection ?? cRes.data
      reset({
        name: c.name ?? c.title ?? '',
        description: c.description ?? '',
        isActive: c.isActive ?? (c.status === 'active'),
      })
      setImageUrl(c.image ?? '')
      const pd = pRes.data
      const plist = Array.isArray(pd) ? pd : pd?.products ?? []
      setProducts(plist)
      const existing = c.products ?? []
      setSelectedProducts(
        existing.map((x: any) => typeof x === 'string' ? x : x._id).filter(Boolean)
      )
    }).finally(() => setLoading(false))
  }, [id, reset])

  const toggleProduct = (pid: string) => {
    setSelectedProducts((prev) => prev.includes(pid) ? prev.filter((x) => x !== pid) : [...prev, pid])
  }

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await updateCollection(id, { ...data, image: imageUrl || undefined, products: selectedProducts })
      router.push('/dashboard/collections')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to update collection')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this collection permanently?')) return
    setDeleting(true)
    try {
      await deleteCollection(id)
      router.push('/dashboard/collections')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#e1e3e5] p-6">
            <div className="h-4 bg-gray-100 rounded animate-pulse mb-3 w-1/3" />
            <div className="h-10 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Edit collection</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save changes
          </Button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input {...register('name', { required: true })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea {...register('description')} rows={4} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000] resize-none" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Collection Image</h3>
            {imageUrl && (
              <div className="relative mb-3 w-32 h-32">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                <button type="button" onClick={() => setImageUrl('')} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Paste image URL…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]" />
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700">Products</h3>
              <span className="text-xs text-gray-400">{selectedProducts.length} selected</span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {products.map((p) => (
                <label key={p._id} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <input type="checkbox" checked={selectedProducts.includes(p._id)} onChange={() => toggleProduct(p._id)}
                    className="rounded border-gray-300 text-[#000000] focus:ring-[#000000]" />
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.name} className="w-8 h-8 rounded object-cover bg-gray-100 flex-shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded bg-gray-100 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">${Number(p.price ?? 0).toFixed(2)}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Status</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input {...register('isActive')} type="checkbox" className="sr-only peer" />
                <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#000000] transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
              </div>
              <span className="text-sm text-gray-700">Active</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}

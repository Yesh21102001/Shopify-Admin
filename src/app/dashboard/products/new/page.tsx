'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus, X, Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { createProduct, getCollections } from '@/lib/api'
import Button from '@/components/ui/Button'

export default function NewProductPage() {
  const router = useRouter()
  const [collections, setCollections] = useState<any[]>([])
  const [images, setImages] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [selectedCollections, setSelectedCollections] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: '', description: '', price: '', compareAtPrice: '', costPerItem: '',
      sku: '', barcode: '', countInStock: '', status: 'active', category: '', vendor: '',
    }
  })

  useEffect(() => {
    getCollections().then((res) => {
      const d = res.data
      setCollections(Array.isArray(d) ? d : d?.collections ?? [])
    }).catch(() => {})
  }, [])

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) setTags([...tags, t])
    setTagInput('')
  }

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t))

  const handleImageUrl = (url: string) => {
    if (url && !images.includes(url)) setImages([...images, url])
  }

  const toggleCollection = (id: string) => {
    setSelectedCollections((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await createProduct({
        ...data,
        price: Number(data.price),
        compareAtPrice: data.compareAtPrice ? Number(data.compareAtPrice) : undefined,
        costPerItem: data.costPerItem ? Number(data.costPerItem) : undefined,
        countInStock: data.countInStock ? Number(data.countInStock) : 0,
        images,
        tags,
        collections: selectedCollections,
      })
      router.push('/dashboard/products')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to create product')
    } finally {
      setSaving(false)
    }
  }

  const price = Number(watch('price') || 0)
  const cost = Number(watch('costPerItem') || 0)
  const profit = price - cost
  const margin = price > 0 ? ((profit / price) * 100).toFixed(1) : '0'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">New product</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">
            Discard
          </button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save product
          </Button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left */}
        <div className="col-span-2 space-y-5">
          {/* Title */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              {...register('name', { required: 'Product title is required' })}
              placeholder="Short sleeve t-shirt"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message as string}</p>}
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              {...register('description')}
              rows={5}
              placeholder="Describe the product…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000] resize-none"
            />
          </div>

          {/* Media */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Media</h3>
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mb-3">
                {images.map((img, i) => (
                  <div key={i} className="relative group aspect-square">
                    <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, j) => j !== i))}
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Paste image URL…"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleImageUrl((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = '' }}}
              />
              <button
                type="button"
                onClick={(e) => {
                  const input = (e.currentTarget.previousElementSibling as HTMLInputElement)
                  handleImageUrl(input.value)
                  input.value = ''
                }}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">Add image URLs or upload files</p>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Pricing</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    {...register('price', { required: 'Price is required' })}
                    type="number" step="0.01" min="0"
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                  />
                </div>
                {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price.message as string}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Compare-at price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    {...register('compareAtPrice')}
                    type="number" step="0.01" min="0"
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cost per item</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    {...register('costPerItem')}
                    type="number" step="0.01" min="0"
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Profit</label>
                  <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-sm text-gray-700 border border-gray-200">
                    ${profit.toFixed(2)}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Margin</label>
                  <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-sm text-gray-700 border border-gray-200">
                    {margin}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Inventory</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">SKU</label>
                <input
                  {...register('sku')}
                  placeholder="SKU-001"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Barcode</label>
                <input
                  {...register('barcode')}
                  placeholder="ISBN, UPC, GTIN…"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity</label>
                <input
                  {...register('countInStock')}
                  type="number" min="0"
                  placeholder="0"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="space-y-5">
          {/* Status */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Status</h3>
            <select
              {...register('status')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Collections */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Collections</h3>
            {collections.length === 0 ? (
              <p className="text-sm text-gray-400">No collections yet</p>
            ) : (
              <div className="space-y-2">
                {collections.map((c) => (
                  <label key={c._id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCollections.includes(c._id)}
                      onChange={() => toggleCollection(c._id)}
                      className="rounded border-gray-300 text-[#000000] focus:ring-[#000000]"
                    />
                    <span className="text-sm text-gray-700">{c.name ?? c.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Organization */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">Organization</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Product type</label>
              <input
                {...register('category')}
                placeholder="e.g. Clothing"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Vendor</label>
              <input
                {...register('vendor')}
                placeholder="e.g. Growww Tech"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f4f4f4] text-[#000000] rounded-full text-xs font-medium">
                    {t}
                    <button type="button" onClick={() => removeTag(t)} className="text-indigo-400 hover:text-[#000000]">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() }}}
                  placeholder="Add tag…"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
                <button type="button" onClick={addTag} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors">
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

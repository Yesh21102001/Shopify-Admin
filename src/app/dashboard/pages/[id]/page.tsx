'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { getCmsPage, updateCmsPage } from '@/lib/api'
import Button from '@/components/ui/Button'

export default function EditPagePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { title: '', handle: '', body: '', status: 'published' as 'published' | 'draft' }
  })

  useEffect(() => {
    getCmsPage(id).then((res: any) => {
      const p = res.data
      if (p) reset({ title: p.title ?? '', handle: p.handle ?? '', body: p.body ?? p.content ?? '', status: p.status ?? 'published' })
    }).finally(() => setLoading(false))
  }, [id, reset])

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await updateCmsPage(id, { ...data, updatedAt: new Date().toISOString() })
      router.push('/dashboard/pages')
    } catch {
      setError('Failed to save page')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="h-4 bg-gray-100 rounded animate-pulse w-1/3 mb-3" />
          <div className="h-16 bg-gray-100 rounded animate-pulse" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Edit page</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Discard</button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>Save page</Button>
        </div>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
              <input {...register('title', { required: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black" />
              {errors.title && <p className="mt-1 text-xs text-red-500">Title is required</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Content</label>
              <textarea {...register('body')} rows={12}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 lg:sticky lg:top-6">
            <h2 className="text-sm font-semibold text-gray-900">Visibility</h2>
            <select {...register('status')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">URL handle</label>
              <input {...register('handle')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-black" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

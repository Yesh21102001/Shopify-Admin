'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { createCmsPage } from '@/lib/api'
import Button from '@/components/ui/Button'

function toHandle(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function NewPagePage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { title: '', handle: '', body: '', status: 'published' as 'published' | 'draft' }
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await createCmsPage({
        ...data,
        handle: data.handle || toHandle(data.title),
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      })
      router.push('/dashboard/pages')
    } catch {
      setError('Failed to create page')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Add page</h1>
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
                onChange={e => { setValue('title', e.target.value); if (!watch('handle')) setValue('handle', toHandle(e.target.value)) }}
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="auto-generated-from-title" />
              <p className="mt-1 text-xs text-gray-400">Leave blank to auto-generate from title</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

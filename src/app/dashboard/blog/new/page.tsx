'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { createBlogPost } from '@/lib/api'
import Button from '@/components/ui/Button'

export default function NewBlogPostPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      title: '', slug: '', excerpt: '', body: '', featuredImage: '',
      author: '', status: 'draft',
    }
  })

  const titleValue = watch('title')

  const handleTitleBlur = () => {
    const slug = titleValue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    setValue('slug', slug)
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) setTags([...tags, t])
    setTagInput('')
  }

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await createBlogPost({ ...data, tags })
      router.push('/dashboard/blog')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to create post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">New post</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Discard</button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>Publish</Button>
        </div>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                {...register('title', { required: 'Title is required' })}
                onBlur={handleTitleBlur}
                placeholder="Post title"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message as string}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Slug</label>
              <input
                {...register('slug')}
                placeholder="post-url-slug"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Excerpt</label>
            <textarea
              {...register('excerpt')}
              rows={3}
              placeholder="Brief summary shown in listings…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000] resize-none"
            />
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Body</label>
            <textarea
              {...register('body', { required: 'Body is required' })}
              rows={14}
              placeholder="Write your post content here…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000] resize-none"
            />
            {errors.body && <p className="mt-1 text-xs text-red-500">{errors.body.message as string}</p>}
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Status</h3>
            <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Featured Image</h3>
            <input {...register('featuredImage')} type="url" placeholder="Paste image URL…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]" />
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Author</h3>
            <input {...register('author')} placeholder="Author name"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]" />
          </div>

          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tags</h3>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f4f4f4] text-[#000000] rounded-full text-xs font-medium">
                  {t}
                  <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} className="text-indigo-400 hover:text-[#000000]">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() }}}
                placeholder="Add tag…"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]" />
              <button type="button" onClick={addTag} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors">Add</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

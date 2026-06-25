'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { getDiscounts, updateDiscount } from '@/lib/api'
import Button from '@/components/ui/Button'

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function EditDiscountPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      code: '',
      discountType: 'percentage',
      value: '',
      minOrderAmount: '',
      maxUses: '',
      startsAt: '',
      expiresAt: '',
      isActive: true,
    }
  })

  const discountType = watch('discountType')

  useEffect(() => {
    getDiscounts().then((res: any) => {
      const list = res.data?.discounts ?? res.data ?? []
      const d = Array.isArray(list) ? list.find((x: any) => x._id === id) : null
      if (d) {
        reset({
          code: d.code ?? '',
          discountType: d.discountType ?? d.type ?? 'percentage',
          value: String(d.value ?? d.discountPercent ?? d.discountAmount ?? ''),
          minOrderAmount: String(d.minOrderAmount ?? d.minPurchase ?? ''),
          maxUses: String(d.maxUses ?? ''),
          startsAt: d.startsAt ? d.startsAt.slice(0, 16) : '',
          expiresAt: d.expiresAt ? d.expiresAt.slice(0, 16) : '',
          isActive: d.isActive ?? true,
        })
      }
    }).finally(() => setLoading(false))
  }, [id, reset])

  const handleGenerate = () => setValue('code', generateCode())

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError('')
    try {
      await updateDiscount(id, {
        ...data,
        value: Number(data.value),
        minOrderAmount: data.minOrderAmount ? Number(data.minOrderAmount) : undefined,
        maxUses: data.maxUses ? Number(data.maxUses) : undefined,
        startsAt: data.startsAt || undefined,
        expiresAt: data.expiresAt || undefined,
      })
      router.push('/dashboard/discounts')
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save discount')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="h-4 bg-gray-100 rounded animate-pulse w-1/3 mb-3" />
          <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Edit discount</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">
            Discard
          </button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save discount
          </Button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          {/* Discount code */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Discount code</label>
            <div className="flex gap-2">
              <input
                {...register('code', { required: 'Code is required' })}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Generate
              </button>
            </div>
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code.message as string}</p>}
            <p className="text-xs text-gray-400 mt-1.5">Customers enter this code at checkout</p>
          </div>

          {/* Type + Value */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">Discount value</h3>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  {...register('discountType')}
                  type="radio"
                  value="percentage"
                  className="text-[#000000] focus:ring-[#000000]"
                />
                <span className="text-sm text-gray-700">Percentage</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  {...register('discountType')}
                  type="radio"
                  value="fixed"
                  className="text-[#000000] focus:ring-[#000000]"
                />
                <span className="text-sm text-gray-700">Fixed amount</span>
              </label>
            </div>
            <div className="max-w-xs">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Value</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                  {discountType === 'percentage' ? '%' : '$'}
                </span>
                <input
                  {...register('value', { required: 'Value is required' })}
                  type="number"
                  step="0.01"
                  min="0"
                  max={discountType === 'percentage' ? 100 : undefined}
                  placeholder="0"
                  className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
              {errors.value && <p className="mt-1 text-xs text-red-500">{errors.value.message as string}</p>}
            </div>
          </div>

          {/* Conditions */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">Conditions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Minimum order value</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    {...register('minOrderAmount')}
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="No minimum"
                    className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Maximum uses</label>
                <input
                  {...register('maxUses')}
                  type="number"
                  min="0"
                  placeholder="Unlimited"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white rounded-xl border border-[#e1e3e5] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">Active dates</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Starts at</label>
                <input
                  {...register('startsAt')}
                  type="datetime-local"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ends at</label>
                <input
                  {...register('expiresAt')}
                  type="datetime-local"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right — Status */}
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
            <p className="text-xs text-gray-400 mt-2">Inactive discounts cannot be applied at checkout</p>
          </div>
        </div>
      </div>
    </div>
  )
}

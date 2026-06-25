'use client'
import { ChevronRight, BookOpen, RotateCcw, Plus, FileText, Lock, Truck, Info, Phone, Scale } from 'lucide-react'
import { MoreHorizontal } from 'lucide-react'

const writtenPolicies = [
  { icon: RotateCcw, label: 'Return and refund policy', badge: null },
  { icon: Lock, label: 'Privacy policy', badge: null },
  { icon: FileText, label: 'Terms of service', badge: null },
  { icon: Truck, label: 'Shipping policy', badge: null },
  { icon: Phone, label: 'Contact information', badge: { label: 'Required', color: 'bg-amber-100 text-amber-700' } },
  { icon: Scale, label: 'Legal notice', badge: { label: 'No policy set', color: 'bg-gray-100 text-gray-600' } },
]

export default function PoliciesSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <BookOpen className="h-5 w-5" />
        Policies
      </h1>

      {/* Return and cancellation rules */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Return and cancellation rules</h2>
          <p className="text-xs text-gray-500 mt-0.5">Set conditions and fees for return and cancellation requests</p>
        </div>
        <div>
          <button className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100">
            <span className="text-sm text-gray-700">Default rules</span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">No rules set</span>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </div>
          </button>
          <button className="w-full flex items-center gap-2.5 px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors text-sm text-gray-700">
            <Plus className="h-4 w-4 text-gray-500" />
            Add rule
          </button>
        </div>
      </div>

      {/* Written policies */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Written policies</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Policies are linked in the footer of checkout and can be added to your{' '}
                <span className="text-blue-600 underline cursor-pointer">online store menu</span>
              </p>
            </div>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <MoreHorizontal className="h-4 w-4 text-gray-500" />
            </button>
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {writtenPolicies.map(policy => (
            <button
              key={policy.label}
              className="w-full flex items-center gap-4 px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                <policy.icon className="h-4 w-4 text-gray-600" />
              </div>
              <span className="flex-1 min-w-0 text-sm text-gray-700">{policy.label}</span>
              <div className="flex items-center gap-2 flex-shrink-0">
                {policy.badge && (
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${policy.badge.color}`}>
                    {policy.badge.label}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

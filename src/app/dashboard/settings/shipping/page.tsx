'use client'
import { ChevronRight, Truck, Package, Plus } from 'lucide-react'
import Button from '@/components/ui/Button'

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <button className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
      <div className="text-left">
        <p className="text-sm text-gray-900">{label}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{value}</span>
        <ChevronRight className="h-4 w-4 text-gray-400" />
      </div>
    </button>
  )
}

function DeliveryMethodRow({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <button className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
          <Truck className="h-4 w-4 text-gray-500" />
        </div>
        <span className="text-sm text-gray-900">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {enabled ? 'On' : 'Off'}
        </span>
        <ChevronRight className="h-4 w-4 text-gray-400" />
      </div>
    </button>
  )
}

export default function ShippingSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <Truck className="h-5 w-5" />
        Shipping and delivery
      </h1>

      {/* Shipping profiles */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-y-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Package className="h-4 w-4 text-gray-500" />
                <h2 className="text-sm font-semibold text-gray-900">Shipping</h2>
              </div>
              <div className="mt-1">
                <p className="text-sm font-medium text-gray-700">Shipping profiles</p>
                <p className="text-xs text-gray-500 mt-0.5">Manage where you ship and rates for products</p>
              </div>
            </div>
            <span className="text-sm text-gray-600 font-medium">1 profile</span>
          </div>
        </div>

        {/* Store default profile */}
        <div className="px-4 py-3 sm:px-6 border-b border-gray-100">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Store default</p>
        </div>
        <button className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100">
          <span className="text-sm font-medium text-gray-900">General profile</span>
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <Package className="h-3.5 w-3.5" />
              All products
            </span>
            <span>1 of 1 location</span>
            <span>2 zones</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </div>
        </button>
        <button className="w-full flex items-center gap-2.5 px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100">
          <Plus className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700">Add custom profile</span>
        </button>

        <SettingRow label="Estimated delivery dates" value="Off" />
        <SettingRow label="Packages" value="1 box" />
        <SettingRow label="Shipping labels" value="None" />
        <SettingRow label="Carrier accounts" value="None" />
      </div>

      {/* Additional delivery methods */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Additional delivery methods</h2>
        </div>
        <DeliveryMethodRow label="Local delivery" enabled={false} />
        <DeliveryMethodRow label="Pickup in store" enabled={false} />
      </div>

      {/* Documents */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Documents</h2>
          <p className="text-xs text-gray-500 mt-0.5">Configure packing slips and other documents for your orders</p>
        </div>
        <button className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors">
          <span className="text-sm text-gray-700">Packing slips</span>
          <ChevronRight className="h-4 w-4 text-gray-400" />
        </button>
      </div>
    </div>
  )
}

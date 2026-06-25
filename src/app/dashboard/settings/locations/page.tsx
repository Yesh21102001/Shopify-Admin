'use client'
import { useState } from 'react'
import { MapPin, Search, ArrowUpDown, SlidersHorizontal } from 'lucide-react'
import Button from '@/components/ui/Button'

const tabs = ['All', 'Active', 'Inactive', 'POS Pro', 'POS Lite', 'Physical storefront']

export default function LocationsSettingsPage() {
  const [activeTab, setActiveTab] = useState('All')

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <MapPin className="h-5 w-5" />
        Locations
      </h1>

      {/* All locations */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">All locations</h2>
            <p className="text-xs text-gray-500 mt-0.5">Using 1 of 200 active locations available on your plan</p>
          </div>
          <Button variant="outline" size="sm">Add location</Button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-gray-100 overflow-x-auto">
          <div className="flex items-center gap-1">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <Search className="h-3.5 w-3.5 text-gray-500" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <ArrowUpDown className="h-3.5 w-3.5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Table header */}
        <div className="overflow-x-auto">
        <div className="grid grid-cols-3 px-4 sm:px-6 py-2.5 border-b border-gray-100 bg-gray-50" style={{minWidth: '28rem'}}>
          <span className="text-xs font-medium text-gray-500">Location</span>
          <span className="text-xs font-medium text-gray-500">POS Subscription</span>
          <span className="text-xs font-medium text-gray-500">Status</span>
        </div>

        {/* Table rows */}
        <div className="divide-y divide-gray-100">
          <div className="grid grid-cols-3 items-center px-4 sm:px-6 py-4" style={{minWidth: '28rem'}}>
            <div>
              <p className="text-sm font-medium text-gray-900">Shop location</p>
              <p className="text-xs text-gray-500 mt-0.5">India</p>
            </div>
            <div>
              <span className="px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full">POS Pro</span>
            </div>
            <div>
              <span className="px-2.5 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Active</span>
            </div>
          </div>
        </div>
        </div>{/* end overflow-x-auto */}
      </div>

      {/* Point of Sale subscriptions */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-gray-900">Point of Sale subscriptions</h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Start selling in person from any location with the in-person selling features included in your plan
          </p>
        </div>
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#96BF48] flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Point of Sale</p>
                <p className="text-xs text-gray-500 mt-0.5">Installed</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Open</Button>
          </div>
        </div>
        <div className="px-4 py-3 sm:px-6 border-t border-gray-100 text-center">
          <button className="text-sm text-blue-600 underline">Learn more about locations</button>
        </div>
      </div>
    </div>
  )
}

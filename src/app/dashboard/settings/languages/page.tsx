'use client'
import { ChevronDown, Languages, MoreHorizontal, Star, Download } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function LanguagesSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <Languages className="h-5 w-5" />
          Languages
        </h1>
        <Button variant="primary" size="sm">Add language</Button>
      </div>

      {/* Languages table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Languages</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Adding translations to your store improves cross-border conversion by an average of 13%
          </p>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-3 px-4 sm:px-6 py-2.5 border-b border-gray-100 bg-gray-50">
          <span className="text-xs font-medium text-gray-500">Language</span>
          <span className="text-xs font-medium text-gray-500">Status</span>
          <span className="text-xs font-medium text-gray-500">Domains</span>
        </div>

        {/* English row */}
        <div className="grid grid-cols-3 items-center px-4 sm:px-6 py-3 sm:py-4">
          <div>
            <p className="text-sm font-medium text-gray-900">English</p>
            <p className="text-xs text-gray-500 mt-0.5">Default</p>
          </div>
          <div>
            <span className="px-2.5 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Published</span>
          </div>
          <div className="flex items-center justify-between">
            <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900 transition-colors">
              1 domain
              <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <MoreHorizontal className="h-4 w-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Translate & Adapt app */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden bg-white">
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <Languages className="h-5 w-5 text-white" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Translate & Adapt</p>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4].map(i => (
                    <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                  ))}
                  <Star className="h-3 w-3 fill-amber-200 text-amber-300" />
                </div>
                <span className="text-xs text-gray-500">4.5</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Translate your store and cater to global audiences</p>
            </div>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-3.5 w-3.5" />
            Install
          </Button>
        </div>
      </div>

      <p className="text-xs text-gray-500 px-1">
        Learn more about{' '}
        <span className="text-blue-600 underline cursor-pointer">languages</span>. To change your account language,{' '}
        <span className="text-blue-600 underline cursor-pointer">manage account</span>.
      </p>
    </div>
  )
}

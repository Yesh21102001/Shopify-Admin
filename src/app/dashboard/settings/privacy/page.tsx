'use client'
import { ChevronRight, Shield, FileText, Cookie, Share2, Mail, UserCheck } from 'lucide-react'
import Button from '@/components/ui/Button'

function PrivacyRow({
  icon: Icon,
  label,
  desc,
  badge,
}: {
  icon: any
  label: string
  desc: string
  badge?: { label: string; color: string }
}) {
  return (
    <button className="w-full flex items-center gap-4 px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 text-left">
      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
        <Icon className="h-4 w-4 text-gray-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {badge && (
          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${badge.color}`}>
            {badge.label}
          </span>
        )}
        <ChevronRight className="h-4 w-4 text-gray-400" />
      </div>
    </button>
  )
}

export default function PrivacySettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <Shield className="h-5 w-5" />
        Customer privacy
      </h1>

      {/* Privacy settings */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Privacy settings</h2>
        </div>
        <PrivacyRow
          icon={FileText}
          label="Privacy policy"
          desc="Published on your online store"
        />
        <PrivacyRow
          icon={Cookie}
          label="Cookie banner"
          desc="Not required for regions you're selling in"
          badge={{ label: 'Automated', color: 'bg-green-100 text-green-700' }}
        />
        <PrivacyRow
          icon={Share2}
          label="Data sharing opt out page"
          desc="Not required for regions you're selling in"
          badge={{ label: 'Automated', color: 'bg-green-100 text-green-700' }}
        />
      </div>

      {/* Network Intelligence */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-gray-500" />
              <p className="text-sm font-medium text-gray-900">Store Network Intelligence</p>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Enabled
              </span>
            </div>
            <Button variant="outline" size="sm">Disable</Button>
          </div>
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            Your customer data is securely used with other data to improve products, ad targeting, and
            personalization for your store. No other merchant can see your data.
          </p>
        </div>
      </div>

      {/* Marketing settings */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-gray-900">Marketing settings</h2>
          </div>
        </div>
        <PrivacyRow
          icon={Mail}
          label="E-mail and SMS marketing in checkout"
          desc="Ask your customers for their marketing preferences"
        />
        <PrivacyRow
          icon={UserCheck}
          label="Double opt-in for marketing"
          desc="Ask your customers to confirm their contact details"
        />
      </div>

      {/* Data storage hosting location */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Data storage hosting location</h2>
        </div>
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-2xl">🇮🇳</span>
            <span className="text-sm font-medium text-gray-900">India</span>
          </div>
        </div>
      </div>
    </div>
  )
}

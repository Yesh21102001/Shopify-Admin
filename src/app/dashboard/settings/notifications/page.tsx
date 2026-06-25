'use client'
import { useState } from 'react'
import { Bell, ChevronRight, Info, Users, UserCog, Package, Webhook } from 'lucide-react'

const notifCategories = [
  {
    icon: Users,
    label: 'Customer notifications',
    desc: 'Notify customers about order and account events',
  },
  {
    icon: UserCog,
    label: 'Staff notifications',
    desc: 'Notify staff members about new order events',
  },
  {
    icon: Package,
    label: 'Fulfillment request notification',
    desc: 'Notify your fulfillment service provider when you mark an order as fulfilled',
  },
  {
    icon: Webhook,
    label: 'Webhooks',
    desc: 'Send XML or JSON notifications about store events to a URL',
  },
]

export default function NotificationsSettingsPage() {
  const [senderEmail, setSenderEmail] = useState('store@growwwtech.com')

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <Bell className="h-5 w-5" />
        Notifications
      </h1>

      {/* Sender email */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Sender email</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            The email your store uses to send and receive emails from your customers
          </p>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {/* Info banner */}
          <div className="flex items-start gap-3 p-3.5 bg-blue-50 border border-blue-200 rounded-lg">
            <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800">
              Public domains like Gmail don't support custom sending. Customers will see your email as{' '}
              <span className="font-medium">store+growwwtech@mailer.growwwtech.com</span>. For better brand recognition,
              use a custom domain or{' '}
              <span className="underline cursor-pointer">create a new one</span>.
            </p>
          </div>

          {/* Email input */}
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0 relative">
              <input
                value={senderEmail}
                onChange={e => setSenderEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                Unverified
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Confirm you have access to this email.{' '}
            <span className="text-blue-600 underline cursor-pointer">Resend verification</span>
          </p>
        </div>
      </div>

      {/* Notification categories */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
        {notifCategories.map(item => (
          <button
            key={item.label}
            className="w-full flex items-center gap-4 px-4 py-3 sm:px-6 sm:py-4 hover:bg-gray-50 transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <item.icon className="h-4 w-4 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-blue-600">{item.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  )
}

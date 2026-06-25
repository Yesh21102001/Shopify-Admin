'use client'
import { useState } from 'react'
import { ShoppingCart, MoreHorizontal, ChevronRight, Info } from 'lucide-react'
import Button from '@/components/ui/Button'

const customerInfoFields = [
  { label: 'Full name', options: ['Require first and last name', 'Require only last name', "Don't include"] },
  { label: 'Company name', options: ["Don't include", 'Optional', 'Required'] },
  { label: 'Address line 2 (apartment, unit, etc.)', options: ['Optional', 'Required', "Don't include"] },
  { label: 'Shipping address phone number', options: ['Required', 'Optional', "Don't include"] },
]

export default function CheckoutSettingsPage() {
  const [contactMethod, setContactMethod] = useState('email')
  const [showShopLink, setShowShopLink] = useState(true)
  const [requireSignIn, setRequireSignIn] = useState(false)
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({
    'Full name': 'Require first and last name',
    'Company name': "Don't include",
    'Address line 2 (apartment, unit, etc.)': 'Optional',
    'Shipping address phone number': 'Required',
  })

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <ShoppingCart className="h-5 w-5" />
        Checkout
      </h1>

      {/* Configurations */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">Configurations</h2>
            <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">New</span>
            <Info className="h-3.5 w-3.5 text-gray-400" />
          </div>
          <p className="text-xs text-gray-500 mt-0.5">Customize checkout and customer accounts</p>
        </div>
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between flex-wrap gap-y-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-900">Growww Tech configuration</p>
                <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">Active</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Last saved: Monday at 5:23 pm</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-1.5 hover:bg-gray-200 rounded-md transition-colors">
                <MoreHorizontal className="h-4 w-4 text-gray-500" />
              </button>
              <Button variant="primary" size="sm">Edit</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Customer contact method */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-gray-900">Customer contact method</h2>
            <Info className="h-3.5 w-3.5 text-gray-400" />
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            The contact method customers enter at checkout will receive order and shipping{' '}
            <span className="underline cursor-pointer">notifications</span>
          </p>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="contactMethod"
                value="phone_email"
                checked={contactMethod === 'phone_email'}
                onChange={() => setContactMethod('phone_email')}
                className="accent-black"
              />
              <span className="text-sm text-gray-700">Phone number or email</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="contactMethod"
                value="email"
                checked={contactMethod === 'email'}
                onChange={() => setContactMethod('email')}
                className="accent-black"
              />
              <span className="text-sm text-gray-700">Email</span>
            </label>
          </div>

          <div className="pt-2 space-y-3 border-t border-gray-100">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showShopLink}
                onChange={e => setShowShopLink(e.target.checked)}
                className="mt-0.5 accent-black"
              />
              <div>
                <p className="text-sm text-gray-700">
                  Show a link for customers to track their order with{' '}
                  <span className="underline cursor-pointer">Shop</span>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Customers will be able to download the app from the order status page
                </p>
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={requireSignIn}
                onChange={e => setRequireSignIn(e.target.checked)}
                className="mt-0.5 accent-black"
              />
              <div>
                <p className="text-sm text-gray-700">Require customers to sign in to their account before checkout</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Customers can only use email when sign-in is required
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Customer information */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Customer information</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {customerInfoFields.map(field => (
            <div key={field.label} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3 sm:px-6 sm:py-4">
              <p className="text-sm text-gray-700 flex-1">{field.label}</p>
              <div className="relative w-full sm:w-auto">
                <select
                  value={fieldValues[field.label]}
                  onChange={e => setFieldValues(prev => ({ ...prev, [field.label]: e.target.value }))}
                  className="pl-3 pr-8 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white appearance-none cursor-pointer"
                >
                  {field.options.map(opt => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
                <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 rotate-90 pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

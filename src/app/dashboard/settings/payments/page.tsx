'use client'
import { useState } from 'react'
import { AlertTriangle, Plus, CreditCard } from 'lucide-react'
import Button from '@/components/ui/Button'

const captureOptions = [
  {
    value: 'auto_checkout',
    label: 'Automatically at checkout',
    desc: 'Capture payment when an order is placed',
  },
  {
    value: 'auto_fulfilled',
    label: 'Automatically when the entire order is fulfilled',
    desc: 'Authorize payment at checkout and capture once the entire order is fulfilled',
  },
  {
    value: 'manual',
    label: 'Manually',
    desc: 'Authorize payment at checkout and capture manually',
  },
]

export default function PaymentsSettingsPage() {
  const [captureMethod, setCaptureMethod] = useState('auto_checkout')

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <CreditCard className="h-5 w-5" />
        Payments
      </h1>

      {/* Warning banner */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-gray-900">Development stores can only process test payments</p>
          <p className="text-sm text-gray-500 mt-1">
            Activate the test payment provider, or set your payment provider to test mode.{' '}
            <span className="underline cursor-pointer">Learn more about testing in development stores</span>.
          </p>
        </div>
      </div>

      {/* Payment providers */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Payment providers</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Providers that enable you to accept payment methods at a rate set by the third-party.
          </p>
        </div>
        <div className="p-4 sm:p-6">
          <Button variant="outline" size="sm">Choose a provider</Button>
        </div>
      </div>

      {/* Supported payment methods */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Supported payment methods</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Payment methods that are available with one of the approved payment providers
          </p>
        </div>
        <div>
          <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-100">
            <div className="flex items-start justify-between flex-wrap gap-4 gap-y-3">
              <div>
                <p className="text-sm font-medium text-gray-900">PayPal</p>
                <p className="text-xs text-gray-500 mt-0.5">No transaction fee · PayPal processing fees apply</p>
                <div className="mt-3">
                  <div className="w-9 h-9 rounded bg-[#003087] flex items-center justify-center">
                    <span className="text-white font-bold text-sm italic">P</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">Activate PayPal</Button>
            </div>
          </div>
          <button className="w-full flex items-center gap-2.5 px-4 py-3 sm:px-6 sm:py-4 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
            <Plus className="h-4 w-4 text-gray-500" />
            Add payment method
          </button>
        </div>
      </div>

      {/* Payment capture method */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Payment capture method</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Payments are authorized when an order is placed. Select how to{' '}
            <span className="underline cursor-pointer text-gray-700">capture payments</span>:
          </p>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {captureOptions.map(option => (
            <label key={option.value} className="flex items-start gap-3 cursor-pointer group">
              <input
                type="radio"
                name="captureMethod"
                value={option.value}
                checked={captureMethod === option.value}
                onChange={() => setCaptureMethod(option.value)}
                className="mt-0.5 accent-black cursor-pointer"
              />
              <div>
                <p className={`text-sm ${captureMethod === option.value ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                  {option.label}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{option.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}

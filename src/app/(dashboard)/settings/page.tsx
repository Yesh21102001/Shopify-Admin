'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Bell, Lock, Store, Check } from 'lucide-react'
import Button from '@/components/ui/Button'
import api from '@/lib/api'

export default function SettingsPage() {
  const [storeSaved, setStoreSaved] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [savingStore, setSavingStore] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const [notifications, setNotifications] = useState({
    newOrder: true,
    lowInventory: true,
    newCustomer: false,
    orderShipped: true,
    weeklyReport: false,
  })

  const STORE_KEY = 'admin_store_settings'
  const savedStore = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem(STORE_KEY) || 'null') : null

  const { register: registerStore, handleSubmit: handleStoreSubmit } = useForm({
    defaultValues: savedStore ?? {
      storeName: 'Growww Tech Store',
      storeEmail: 'store@growwwtech.com',
      currency: 'USD',
      timezone: 'Asia/Kolkata',
    }
  })

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword, watch } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  })

  const newPassword = watch('newPassword')

  const onSaveStore = async (data: any) => {
    setSavingStore(true)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
      await api.put('/settings', data).catch(() => {})
      setStoreSaved(true)
      setTimeout(() => setStoreSaved(false), 2500)
    } finally {
      setSavingStore(false)
    }
  }

  const onChangePassword = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    setSavingPassword(true)
    setPasswordError('')
    try {
      await api.put('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      setPasswordSaved(true)
      resetPassword()
      setTimeout(() => setPasswordSaved(false), 2500)
    } catch (err: any) {
      setPasswordError(err.response?.data?.message ?? 'Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const notificationItems = [
    { key: 'newOrder' as const, label: 'New order placed', description: 'Get notified when a customer places an order' },
    { key: 'lowInventory' as const, label: 'Low inventory alert', description: 'Alert when a product stock drops below 5' },
    { key: 'newCustomer' as const, label: 'New customer sign-up', description: 'Notify when a new account is created' },
    { key: 'orderShipped' as const, label: 'Order shipped', description: 'Confirm when an order ships' },
    { key: 'weeklyReport' as const, label: 'Weekly sales report', description: 'Summary of the week every Monday' },
  ]

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-semibold text-gray-900">Settings</h1>

      {/* Store info */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <Store className="h-5 w-5 text-indigo-500" />
          <h2 className="text-sm font-semibold text-gray-900">Store Information</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Store name</label>
              <input
                {...registerStore('storeName')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Store email</label>
              <input
                {...registerStore('storeEmail')}
                type="email"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
              <select
                {...registerStore('currency')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              >
                <option value="USD">USD — US Dollar</option>
                <option value="INR">INR — Indian Rupee</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="AUD">AUD — Australian Dollar</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Timezone</label>
              <select
                {...registerStore('timezone')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Europe/Paris">Europe/Paris (CET)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleStoreSubmit(onSaveStore)} loading={savingStore} size="sm">
              {storeSaved ? (
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Saved
                </span>
              ) : 'Save changes'}
            </Button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <Bell className="h-5 w-5 text-indigo-500" />
          <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
        </div>
        <div className="p-6 space-y-4">
          {notificationItems.map(({ key, label, description }) => (
            <div key={key} className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{description}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleNotification(key)}
                className={`relative flex-shrink-0 w-10 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#000000] focus:ring-offset-2 ${
                  notifications[key] ? 'bg-[#000000]' : 'bg-gray-200'
                }`}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  notifications[key] ? 'translate-x-4' : 'translate-x-0'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-xl border border-[#e1e3e5] overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <Lock className="h-5 w-5 text-indigo-500" />
          <h2 className="text-sm font-semibold text-gray-900">Change Password</h2>
        </div>
        <div className="p-6 space-y-4">
          {passwordError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {passwordError}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Current password</label>
            <input
              {...registerPassword('currentPassword', { required: true })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">New password</label>
            <input
              {...registerPassword('newPassword', { required: true, minLength: { value: 8, message: 'At least 8 characters' } })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm new password</label>
            <input
              {...registerPassword('confirmPassword', { required: true })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#000000]"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handlePasswordSubmit(onChangePassword)} loading={savingPassword} size="sm">
              {passwordSaved ? (
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Updated
                </span>
              ) : 'Update password'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

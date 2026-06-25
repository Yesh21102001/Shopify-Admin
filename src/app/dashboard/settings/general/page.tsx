'use client'
import { useState } from 'react'
import { ChevronRight, Store, MapPin, MoreHorizontal, Lock, Check, Pencil } from 'lucide-react'
import { useForm } from 'react-hook-form'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import api from '@/lib/api'

const STORE_KEY = 'admin_store_contact'
const ADDR_KEY = 'admin_store_address'

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

export default function GeneralSettingsPage() {
  // ── contact state ──
  const [contact, setContact] = useState(() => getStored(STORE_KEY, {
    name: 'Growww Tech Store',
    email: 'store@growwwtech.com',
    phone: '+91 9177116371',
  }))
  const [editingContact, setEditingContact] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [contactSaved, setContactSaved] = useState(false)

  // ── address state ──
  const [address, setAddress] = useState(() => getStored(ADDR_KEY, {
    address1: 'FLAT NO G2 956, 957B, SRI NILAYAM',
    address2: 'Nethaji road Gokul plots kphb 9th phase',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500085',
    country: 'India',
  }))
  const [editingAddress, setEditingAddress] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)
  const [addressSaved, setAddressSaved] = useState(false)

  // ── store defaults state ──
  const [region, setRegion] = useState('India')
  const [unitSystem, setUnitSystem] = useState('metric')
  const [weightUnit, setWeightUnit] = useState('kg')
  const [timezone, setTimezone] = useState('Asia/Kolkata')
  const [savingDefaults, setSavingDefaults] = useState(false)
  const [defaultsSaved, setDefaultsSaved] = useState(false)

  // ── order ID state ──
  const [orderPrefix, setOrderPrefix] = useState('#')
  const [orderSuffix, setOrderSuffix] = useState('')
  const [savingOrder, setSavingOrder] = useState(false)
  const [orderSaved, setOrderSaved] = useState(false)

  // ── password state ──
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  // contact form
  const contactForm = useForm({ defaultValues: contact })
  const addressForm = useForm({ defaultValues: address })

  const onSaveContact = async (data: typeof contact) => {
    setSavingContact(true)
    await new Promise(r => setTimeout(r, 400))
    localStorage.setItem(STORE_KEY, JSON.stringify(data))
    setContact(data)
    setContactSaved(true)
    setSavingContact(false)
    setTimeout(() => { setContactSaved(false); setEditingContact(false) }, 1000)
  }

  const onSaveAddress = async (data: typeof address) => {
    setSavingAddress(true)
    await new Promise(r => setTimeout(r, 400))
    localStorage.setItem(ADDR_KEY, JSON.stringify(data))
    setAddress(data)
    setAddressSaved(true)
    setSavingAddress(false)
    setTimeout(() => { setAddressSaved(false); setEditingAddress(false) }, 1000)
  }

  const handleSaveDefaults = async () => {
    setSavingDefaults(true)
    await new Promise(r => setTimeout(r, 500))
    setDefaultsSaved(true)
    setTimeout(() => setDefaultsSaved(false), 2500)
    setSavingDefaults(false)
  }

  const handleSaveOrder = async () => {
    setSavingOrder(true)
    await new Promise(r => setTimeout(r, 500))
    setOrderSaved(true)
    setTimeout(() => setOrderSaved(false), 2500)
    setSavingOrder(false)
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

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <Store className="h-5 w-5" />
        General
      </h1>

      {/* Store contact details */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Store contact details</h2>
        </div>
        <div>
          {/* Contact row */}
          <div className="flex items-center flex-wrap gap-4 gap-y-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100 group">
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <Store className="h-4 w-4 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{contact.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{contact.email} · {contact.phone}</p>
            </div>
            <button
              onClick={() => { contactForm.reset(contact); setEditingContact(true) }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          </div>

          {/* Address row */}
          <div className="flex items-center flex-wrap gap-4 gap-y-2 px-4 py-3 sm:px-6 sm:py-4 group">
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <MapPin className="h-4 w-4 text-gray-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700">Store address</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {address.city}, {address.state}, {address.country} {address.pincode}
              </p>
            </div>
            <button
              onClick={() => { addressForm.reset(address); setEditingAddress(true) }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          </div>
        </div>
      </div>

      {/* Store defaults */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Store defaults</h2>
        </div>
        <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-y-3 pb-4 border-b border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-900">Currency display</p>
              <p className="text-xs text-gray-500 mt-0.5">
                To manage the currencies customers see, go to{' '}
                <span className="underline cursor-pointer">Markets</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700 bg-gray-100 px-3 py-1.5 rounded-md font-medium">Indian Rupee (INR ₹)</span>
              <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                <MoreHorizontal className="h-4 w-4 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Backup Region</label>
            <select
              value={region}
              onChange={e => setRegion(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option>India</option>
              <option>United States</option>
              <option>United Kingdom</option>
              <option>Australia</option>
            </select>
            <p className="text-xs text-gray-500">Determines settings for customers outside of your markets</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Unit system</label>
              <select
                value={unitSystem}
                onChange={e => setUnitSystem(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="metric">Metric system</option>
                <option value="imperial">Imperial system</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Default weight unit</label>
              <select
                value={weightUnit}
                onChange={e => setWeightUnit(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="g">Gram (g)</option>
                <option value="lb">Pound (lb)</option>
                <option value="oz">Ounce (oz)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Time zone</label>
            <select
              value={timezone}
              onChange={e => setTimezone(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="Asia/Kolkata">(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi</option>
              <option value="America/New_York">(GMT-05:00) Eastern Time (US & Canada)</option>
              <option value="America/Los_Angeles">(GMT-08:00) Pacific Time (US & Canada)</option>
              <option value="Europe/London">(GMT+00:00) London</option>
              <option value="Asia/Tokyo">(GMT+09:00) Tokyo</option>
            </select>
            <p className="text-xs text-gray-500">Sets the time for when orders and analytics are recorded</p>
          </div>

          <p className="text-xs text-gray-500">
            To change your user level time zone and language visit your{' '}
            <span className="text-blue-600 underline cursor-pointer">account settings</span>
          </p>

          <div className="flex justify-end pt-2">
            <Button onClick={handleSaveDefaults} loading={savingDefaults} size="sm">
              {defaultsSaved ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Saved</span> : 'Save'}
            </Button>
          </div>
        </div>
      </div>

      {/* Order ID format */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Order ID format</h2>
          <p className="text-xs text-gray-500 mt-1">Shown on the order page, customer pages, and customer order notifications to identify order</p>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Prefix</label>
              <input
                value={orderPrefix}
                onChange={e => setOrderPrefix(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="#"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Suffix</label>
              <input
                value={orderSuffix}
                onChange={e => setOrderSuffix(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder=""
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Your order ID will appear as{' '}
            <span className="font-medium text-gray-700">{orderPrefix}1001{orderSuffix}</span>
          </p>
          <div className="flex justify-end">
            <Button onClick={handleSaveOrder} loading={savingOrder} size="sm">
              {orderSaved ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Saved</span> : 'Save'}
            </Button>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100">
          <Lock className="h-5 w-5 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-900">Change Password</h2>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {passwordError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {passwordError}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Current password</label>
            <input
              {...registerPassword('currentPassword', { required: true })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">New password</label>
            <input
              {...registerPassword('newPassword', { required: true, minLength: 8 })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Confirm new password</label>
            <input
              {...registerPassword('confirmPassword', { required: true })}
              type="password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handlePasswordSubmit(onChangePassword)} loading={savingPassword} size="sm">
              {passwordSaved ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Updated</span> : 'Update password'}
            </Button>
          </div>
        </div>
      </div>

      {/* ── Edit Contact Modal ── */}
      <Modal open={editingContact} onClose={() => setEditingContact(false)} title="Edit store contact" size="sm">
        <form onSubmit={contactForm.handleSubmit(onSaveContact)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Store name</label>
            <input
              {...contactForm.register('name', { required: true })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              {...contactForm.register('email', { required: true })}
              type="email"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input
              {...contactForm.register('phone')}
              type="tel"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditingContact(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={savingContact}>
              {contactSaved ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Saved</span> : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Edit Address Modal ── */}
      <Modal open={editingAddress} onClose={() => setEditingAddress(false)} title="Edit store address" size="md">
        <form onSubmit={addressForm.handleSubmit(onSaveAddress)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Address line 1</label>
            <input
              {...addressForm.register('address1', { required: true })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Address line 2</label>
            <input
              {...addressForm.register('address2')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">City</label>
              <input
                {...addressForm.register('city', { required: true })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">State / Region</label>
              <input
                {...addressForm.register('state', { required: true })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">PIN code</label>
              <input
                {...addressForm.register('pincode', { required: true })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Country</label>
              <select
                {...addressForm.register('country')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option>India</option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Australia</option>
                <option>Canada</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditingAddress(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={savingAddress}>
              {addressSaved ? <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Saved</span> : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

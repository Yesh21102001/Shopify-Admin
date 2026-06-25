'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Store, CreditCard, ShoppingCart, Truck, MapPin,
  Bell, Languages, Shield, BookOpen,
} from 'lucide-react'
import clsx from 'clsx'

type SettingsItem = { label: string; short: string; href: string; icon: any }

const SETTINGS_NAV: SettingsItem[] = [
  { label: 'General',            short: 'General',       href: '/dashboard/settings/general',       icon: Store },
  { label: 'Payments',           short: 'Payments',      href: '/dashboard/settings/payments',      icon: CreditCard },
  { label: 'Checkout',           short: 'Checkout',      href: '/dashboard/settings/checkout',      icon: ShoppingCart },
  { label: 'Shipping and delivery', short: 'Shipping',   href: '/dashboard/settings/shipping',      icon: Truck },
  { label: 'Locations',          short: 'Locations',     href: '/dashboard/settings/locations',     icon: MapPin },
  { label: 'Notifications',      short: 'Notifs',        href: '/dashboard/settings/notifications', icon: Bell },
  { label: 'Languages',          short: 'Languages',     href: '/dashboard/settings/languages',     icon: Languages },
  { label: 'Customer privacy',   short: 'Privacy',       href: '/dashboard/settings/privacy',       icon: Shield },
  { label: 'Policies',           short: 'Policies',      href: '/dashboard/settings/policies',      icon: BookOpen },
]

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 min-h-[calc(100vh-112px)]">

      {/* Settings sidebar — desktop only; mobile uses main sidebar sub-nav */}
      <div className="hidden lg:block lg:w-56 flex-shrink-0 bg-white rounded-xl border border-gray-200 self-start lg:sticky lg:top-6 overflow-hidden">

        {/* Store header — desktop only */}
        <div className="hidden lg:flex items-center gap-2.5 px-4 py-3 border-b border-gray-100">
          <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            G
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 leading-tight truncate">Growww Tech</p>
            <p className="text-xs text-gray-500 truncate">growwwtech.com</p>
          </div>
        </div>

        {/* Mobile: horizontal pill tabs */}
        <nav className="lg:hidden p-2">
          <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-hide snap-x snap-mandatory">
            {SETTINGS_NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'flex-shrink-0 snap-start flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-[11px] font-medium transition-colors',
                    active
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="whitespace-nowrap">{item.short}</span>
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Desktop: vertical list */}
        <nav className="hidden lg:block p-2 space-y-0.5">
          {SETTINGS_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] transition-colors',
                  active
                    ? 'bg-gray-900 text-white font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Page content */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  )
}

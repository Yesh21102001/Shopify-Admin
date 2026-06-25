'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, ShoppingBag, Package, Users, Tag, BarChart2,
  Settings, LogOut, CreditCard, Megaphone, FileText, ChevronRight, X,
  Store, ShoppingCart, Truck, MapPin, Bell, Languages, Shield, BookOpen,
} from 'lucide-react'
import clsx from 'clsx'
import { clearAdminAuth, getAdminUser } from '@/lib/auth'
import { useEffect, useState } from 'react'

type NavChild = { label: string; href: string }
type NavItem = { label: string; icon: any; href?: string; children?: NavChild[] }

const SETTINGS_SUB = [
  { label: 'General',       href: '/dashboard/settings/general',       icon: Store },
  { label: 'Payments',      href: '/dashboard/settings/payments',      icon: CreditCard },
  { label: 'Checkout',      href: '/dashboard/settings/checkout',      icon: ShoppingCart },
  { label: 'Shipping',      href: '/dashboard/settings/shipping',      icon: Truck },
  { label: 'Locations',     href: '/dashboard/settings/locations',     icon: MapPin },
  { label: 'Notifications', href: '/dashboard/settings/notifications', icon: Bell },
  { label: 'Languages',     href: '/dashboard/settings/languages',     icon: Languages },
  { label: 'Privacy',       href: '/dashboard/settings/privacy',       icon: Shield },
  { label: 'Policies',      href: '/dashboard/settings/policies',      icon: BookOpen },
]

const NAV: NavItem[] = [
  { label: 'Home', icon: LayoutDashboard, href: '/dashboard/overview' },
  {
    label: 'Orders', icon: ShoppingBag,
    children: [
      { label: 'Orders', href: '/dashboard/orders' },
      { label: 'Drafts', href: '/dashboard/drafts' },
      { label: 'Abandoned checkouts', href: '/dashboard/abandoned' },
    ],
  },
  {
    label: 'Products', icon: Package,
    children: [
      { label: 'Products', href: '/dashboard/products' },
      { label: 'Collections', href: '/dashboard/collections' },
      { label: 'Inventory', href: '/dashboard/inventory' },
      { label: 'Gift cards', href: '/dashboard/gift-cards' },
    ],
  },
  { label: 'Customers', icon: Users, href: '/dashboard/customers' },
  {
    label: 'Content', icon: FileText,
    children: [
      { label: 'Pages', href: '/dashboard/pages' },
      { label: 'Blog posts', href: '/dashboard/blog' },
      { label: 'Files', href: '/dashboard/files' },
    ],
  },
  { label: 'Finance', icon: CreditCard, href: '/dashboard/finance' },
  {
    label: 'Analytics', icon: BarChart2,
    children: [
      { label: 'Overview', href: '/dashboard/analytics' },
      { label: 'Reports', href: '/dashboard/reports' },
    ],
  },
  { label: 'Marketing', icon: Megaphone, href: '/dashboard/marketing' },
  { label: 'Discounts', icon: Tag, href: '/dashboard/discounts' },
]

function isGroupActive(item: NavItem, pathname: string): boolean {
  if (item.href) return pathname === item.href || pathname.startsWith(item.href + '/')
  return item.children?.some(c => pathname === c.href || pathname.startsWith(c.href + '/')) ?? false
}

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [open, setOpen] = useState<Record<string, boolean>>({})

  useEffect(() => { setUser(getAdminUser()) }, [])

  useEffect(() => {
    const expanded: Record<string, boolean> = {}
    NAV.forEach(item => {
      if (item.children && isGroupActive(item, pathname)) expanded[item.label] = true
    })
    setOpen(prev => ({ ...prev, ...expanded }))
  }, [pathname])

  // Close sidebar on mobile when route changes
  useEffect(() => { onClose?.() }, [pathname])

  const toggle = (label: string) => setOpen(prev => ({ ...prev, [label]: !prev[label] }))
  const handleLogout = () => { clearAdminAuth(); router.push('/login') }

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'GW'

  return (
    <div
      className={clsx(
        'fixed left-0 top-0 h-full w-[240px] flex flex-col z-30 transition-transform duration-300',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
      style={{ background: '#0a0a0a' }}
    >
      {/* Store header */}
      <div className="px-3 py-3 border-b border-white/10">
        <div className="flex items-center justify-between">
          <button className="flex-1 flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/[0.06] transition-colors">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
              style={{ background: '#222' }}>
              G
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-white text-sm font-semibold leading-tight truncate">Growww Tech</p>
              <p className="text-white/50 text-xs truncate">growwwtech.com</p>
            </div>
          </button>
          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-white/40 hover:text-white/80 rounded-md transition-colors ml-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 overflow-y-auto">
        <div className="space-y-0.5">
          {NAV.map((item) => {
            const active = isGroupActive(item, pathname)

            if (!item.children) {
              return (
                <Link key={item.label} href={item.href!}
                  className={clsx(
                    'flex items-center gap-3 px-2.5 py-[7px] rounded-lg text-sm font-medium transition-all duration-150',
                    active ? 'text-white' : 'text-white/60 hover:text-white/90'
                  )}
                  style={active ? { background: 'rgba(255,255,255,0.12)' } : {}}
                  onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
                  onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = '' }}
                >
                  <item.icon className="h-[17px] w-[17px] flex-shrink-0" />
                  {item.label}
                </Link>
              )
            }

            const isOpen = open[item.label] ?? false
            return (
              <div key={item.label}>
                <button
                  onClick={() => toggle(item.label)}
                  className={clsx(
                    'w-full flex items-center gap-3 px-2.5 py-[7px] rounded-lg text-sm font-medium transition-all duration-150',
                    active ? 'text-white' : 'text-white/60 hover:text-white/90'
                  )}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
                >
                  <item.icon className="h-[17px] w-[17px] flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronRight className={clsx('h-3.5 w-3.5 flex-shrink-0 transition-transform duration-200 text-white/30', isOpen && 'rotate-90')} />
                </button>

                {isOpen && (
                  <div className="mt-0.5 mb-0.5 ml-[13px] pl-3.5 border-l border-white/[0.08] space-y-0.5">
                    {item.children.map(child => {
                      const childActive = pathname === child.href || pathname.startsWith(child.href + '/')
                      return (
                        <Link key={child.href} href={child.href}
                          className={clsx(
                            'block px-2.5 py-[6px] rounded-lg text-xs font-medium transition-all duration-150',
                            childActive ? 'text-white' : 'text-white/50 hover:text-white/80'
                          )}
                          style={childActive ? { background: 'rgba(255,255,255,0.10)' } : {}}
                          onMouseEnter={e => { if (!childActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)' }}
                          onMouseLeave={e => { if (!childActive) (e.currentTarget as HTMLElement).style.background = '' }}
                        >
                          {child.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-2 pt-2 border-t border-white/10">
          <Link href="/dashboard/settings"
            className={clsx(
              'flex items-center gap-3 px-2.5 py-[7px] rounded-lg text-sm font-medium transition-all duration-150',
              pathname.startsWith('/dashboard/settings') ? 'text-white' : 'text-white/60 hover:text-white/90'
            )}
            style={pathname.startsWith('/dashboard/settings') ? { background: 'rgba(255,255,255,0.12)' } : {}}
            onMouseEnter={e => { if (!pathname.startsWith('/dashboard/settings')) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
            onMouseLeave={e => { if (!pathname.startsWith('/dashboard/settings')) (e.currentTarget as HTMLElement).style.background = '' }}
          >
            <Settings className="h-[17px] w-[17px] flex-shrink-0" />
            Settings
          </Link>

          {/* Settings sub-nav — mobile only, expands when inside settings */}
          {pathname.startsWith('/dashboard/settings') && (
            <div className="lg:hidden mt-1 ml-[13px] pl-3.5 border-l border-white/[0.08] space-y-0.5">
              {SETTINGS_SUB.map(item => {
                const active = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link key={item.href} href={item.href}
                    className={clsx(
                      'flex items-center gap-2 px-2.5 py-[6px] rounded-lg text-xs font-medium transition-all duration-150',
                      active ? 'text-white' : 'text-white/50 hover:text-white/80'
                    )}
                    style={active ? { background: 'rgba(255,255,255,0.10)' } : {}}
                    onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)' }}
                    onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = '' }}
                  >
                    <item.icon className="h-3.5 w-3.5 flex-shrink-0" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ background: '#333' }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">{user?.name ?? 'Admin'}</p>
            <p className="text-white/40 text-xs truncate">{user?.email ?? ''}</p>
          </div>
          <button onClick={handleLogout} title="Sign out"
            className="p-1.5 text-white/40 hover:text-white/80 rounded-md transition-colors hover:bg-white/[0.06]">
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

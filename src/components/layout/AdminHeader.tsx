'use client'
import { usePathname } from 'next/navigation'
import { Bell, Search, LogOut, Menu } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getAdminUser, clearAdminAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'

function getPageTitle(pathname: string): string {
  const map: Record<string, string> = {
    '/dashboard/overview': 'Home',
    '/dashboard/orders': 'Orders',
    '/dashboard/drafts': 'Drafts',
    '/dashboard/abandoned': 'Abandoned checkouts',
    '/dashboard/products': 'Products',
    '/dashboard/collections': 'Collections',
    '/dashboard/inventory': 'Inventory',
    '/dashboard/gift-cards': 'Gift cards',
    '/dashboard/customers': 'Customers',
    '/dashboard/pages': 'Pages',
    '/dashboard/blog': 'Blog posts',
    '/dashboard/files': 'Files',
    '/dashboard/finance': 'Finance',
    '/dashboard/analytics': 'Analytics',
    '/dashboard/reports': 'Reports',
    '/dashboard/marketing': 'Marketing',
    '/dashboard/discounts': 'Discounts',
    '/dashboard/settings': 'Settings',
  }
  if (map[pathname]) return map[pathname]
  const s = pathname.split('/')
  if (s.includes('orders')) return 'Order details'
  if (s.includes('products')) return s.includes('new') ? 'Add product' : 'Edit product'
  if (s.includes('collections')) return s.includes('new') ? 'Create collection' : 'Edit collection'
  if (s.includes('customers')) return 'Customer details'
  if (s.includes('blog')) return s.includes('new') ? 'Create post' : 'Edit post'
  if (s.includes('discounts')) return s.includes('new') ? 'Create discount' : 'Discount'
  return 'Dashboard'
}

interface AdminHeaderProps {
  onMenuClick?: () => void
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)

  useEffect(() => { setUser(getAdminUser()) }, [])

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'GW'

  const handleLogout = () => {
    clearAdminAuth()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-20 h-14 bg-white flex items-center px-4 lg:px-5 gap-3" style={{ borderBottom: '1px solid #e1e3e5' }}>

      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-1.5 rounded-lg hover:bg-[#f6f6f7] transition-colors"
        style={{ color: '#6d7175' }}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-[400px]">
        <div className={`relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${searchFocused ? 'ring-2 ring-[#000000] ring-offset-1' : ''}`}
          style={{ background: '#f6f6f7', border: '1px solid #c9cccf' }}>
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: '#8c9196' }} />
          <input
            type="text"
            placeholder="Search"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full text-sm bg-transparent outline-none"
            style={{ color: '#303030' }}
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium"
            style={{ background: '#e4e5e7', color: '#6d7175', fontSize: '10px' }}>
            /
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Page title chip */}
        <span className="hidden lg:inline-flex text-sm font-medium" style={{ color: '#6d7175' }}>
          {getPageTitle(pathname)}
        </span>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg transition-colors hover:bg-[#f6f6f7]"
          style={{ color: '#6d7175' }}>
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#d82c0d] rounded-full border-2 border-white" />
        </button>

        {/* User avatar */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg transition-colors hover:bg-[#f6f6f7]"
          >
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: '#000000' }}>
              {initials}
            </div>
            <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate" style={{ color: '#303030' }}>
              {user?.name ?? 'Admin'}
            </span>
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-full mt-1.5 bg-white rounded-xl py-1.5 min-w-[200px] z-20"
                style={{ border: '1px solid #e1e3e5', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
                <div className="px-3 py-2.5" style={{ borderBottom: '1px solid #e1e3e5' }}>
                  <p className="text-sm font-semibold" style={{ color: '#303030' }}>{user?.name ?? 'Admin'}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#6d7175' }}>{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-[#f6f6f7]"
                  style={{ color: '#d82c0d' }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

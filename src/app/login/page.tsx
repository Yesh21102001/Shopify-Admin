'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import { adminLogin } from '@/lib/api'
import { setAdminToken } from '@/lib/auth'

interface LoginForm { email: string; password: string }

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    setError('')
    try {
      const res = await adminLogin(data)
      const { token, user } = res.data
      if (user?.role !== 'admin') { setError('Access denied. Admin accounts only.'); return }
      setAdminToken(token, user)
      router.push('/dashboard/overview')
    } catch {
      setError('Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#f6f6f7' }}>
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
            style={{ background: '#000000' }}>
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold" style={{ color: '#303030' }}>Growww Tech</h1>
          <p className="text-sm mt-1" style={{ color: '#6d7175' }}>Sign in to your store</p>
        </div>

        <div className="bg-white rounded-xl p-7" style={{ border: '1px solid #e1e3e5' }}>
          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: '#fed3d1', color: '#7a0f10' }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#303030' }}>Email</label>
              <input
                {...register('email', { required: 'Email is required' })}
                type="email"
                placeholder="admin@growwwtech.com"
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{ border: '1px solid #c9cccf', color: '#303030' }}
                onFocus={e => { (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px rgba(0,0,0,0.15)'; (e.target as HTMLInputElement).style.border = '1px solid #000000' }}
                onBlur={e => { (e.target as HTMLInputElement).style.boxShadow = ''; (e.target as HTMLInputElement).style.border = '1px solid #c9cccf' }}
              />
              {errors.email && <p className="mt-1 text-xs" style={{ color: '#d82c0d' }}>{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#303030' }}>Password</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 rounded-lg text-sm outline-none transition-all"
                  style={{ border: '1px solid #c9cccf', color: '#303030' }}
                  onFocus={e => { (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px rgba(0,0,0,0.15)'; (e.target as HTMLInputElement).style.border = '1px solid #000000' }}
                  onBlur={e => { (e.target as HTMLInputElement).style.boxShadow = ''; (e.target as HTMLInputElement).style.border = '1px solid #c9cccf' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6d7175' }}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs" style={{ color: '#d82c0d' }}>{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-60 mt-2"
              style={{ background: '#000000' }}
              onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLElement).style.background = '#1a1a1a' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#000000' }}
            >
              {loading ? 'Signing in…' : 'Log in'}
            </button>
          </form>
        </div>
        <p className="text-center text-xs mt-6" style={{ color: '#8c9196' }}>
          Growww Tech internal tool — authorised personnel only
        </p>
      </div>
    </div>
  )
}

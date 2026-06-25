import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string
  trend?: number
  icon: React.ReactNode
  color?: string
}

export default function StatsCard({ title, value, trend, icon }: StatsCardProps) {
  const up = (trend ?? 0) >= 0
  return (
    <div className="bg-white rounded-xl p-5" style={{ border: '1px solid #e1e3e5' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium" style={{ color: '#6d7175' }}>{title}</p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: '#303030' }}>{value}</p>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? 'text-[#000000]' : 'text-[#d82c0d]'}`}>
                {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {Math.abs(trend)}%
              </span>
              <span className="text-xs" style={{ color: '#8c9196' }}>vs last month</span>
            </div>
          )}
        </div>
        <div className="p-2.5 rounded-lg flex-shrink-0" style={{ background: '#f6f6f7' }}>
          {icon}
        </div>
      </div>
    </div>
  )
}

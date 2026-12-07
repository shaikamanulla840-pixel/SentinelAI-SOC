'use client'

import { TrendingUp, AlertTriangle } from 'lucide-react'
import { useEffect, useState } from 'react'

interface MetricCardProps {
  title: string
  value: number
  icon: React.ReactNode
  trend?: number
  status?: 'normal' | 'warning' | 'critical'
  subtitle?: string
  animated?: boolean
}

export default function MetricCard({
  title,
  value,
  icon,
  trend,
  status = 'normal',
  subtitle,
  animated = true,
}: MetricCardProps) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (!animated) {
      setDisplayValue(value)
      return
    }

    let animationFrame: NodeJS.Timeout
    const increment = value / 30
    let current = 0

    const animate = () => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
      } else {
        setDisplayValue(Math.floor(current))
        animationFrame = setTimeout(animate, 30)
      }
    }

    animate()
    return () => clearTimeout(animationFrame)
  }, [value, animated])

  const statusColors = {
    normal: 'text-[#22c55e]',
    warning: 'text-[#f97316]',
    critical: 'text-[#ef4444]',
  }

  const statusBgColors = {
    normal: 'bg-[#22c55e]/10',
    warning: 'bg-[#f97316]/10',
    critical: 'bg-[#ef4444]/10',
  }

  const iconGlowColors = {
    normal: 'shadow-[0_0_20px_rgba(34,197,94,0.3)]',
    warning: 'shadow-[0_0_20px_rgba(249,115,22,0.3)]',
    critical: 'shadow-[0_0_20px_rgba(239,68,68,0.5)]',
  }

  return (
    <div className={`relative group animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      {/* Animated background gradient */}
      <div className={`absolute inset-0 rounded-lg bg-gradient-to-br from-[#1a1f3a] via-[#1a1f3a] to-[#0f1725] opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      
      {/* Glow effect for critical/warning */}
      {status !== 'normal' && (
        <div className={`absolute inset-0 rounded-lg ${status === 'critical' ? 'bg-[#ef4444]/5' : 'bg-[#f97316]/5'} opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse`} />
      )}

      <div className="relative bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 hover:border-[#0ea5e9] transition-all duration-300 overflow-hidden group-hover:shadow-[0_0_30px_rgba(14,165,233,0.2)]">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-[#94a3b8] text-sm font-medium">{title}</p>
            {subtitle && <p className="text-[#64748b] text-xs mt-1">{subtitle}</p>}
          </div>
          <div className={`p-2 rounded-lg ${statusBgColors[status]} ${iconGlowColors[status]} transition-shadow duration-300`}>
            <div className={`${statusColors[status]}`}>{icon}</div>
          </div>
        </div>

        <div className="mb-4">
          <div className="text-3xl font-bold text-white tabular-nums">{displayValue.toLocaleString()}</div>
        </div>

        {trend !== undefined && (
          <div className={`flex items-center gap-1 transition-all duration-300 ${status === 'critical' ? 'text-[#ef4444]' : status === 'warning' ? 'text-[#f97316]' : 'text-[#22c55e]'}`}>
            <TrendingUp size={16} />
            <span className="text-sm">
              {status === 'critical' || status === 'warning' ? '+' : '+'}
              {trend}% from yesterday
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

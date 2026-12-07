'use client'

import GaugeComponent from './gauge-component'
import { TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'

interface BehavioralAnalyticsCardProps {
  title: string
  metric: number
  metricLabel: string
  gaugeColor?: 'green' | 'orange' | 'red' | 'cyan'
  status: 'normal' | 'warning' | 'anomaly'
  trend?: number
  description: string
  formula?: string
  unit?: string
}

export default function BehavioralAnalyticsCard({
  title,
  metric,
  metricLabel,
  gaugeColor = 'cyan',
  status,
  trend,
  description,
  formula,
  unit = '',
}: BehavioralAnalyticsCardProps) {
  const statusConfig = {
    normal: {
      bg: 'bg-[#22c55e]/10',
      text: 'text-[#22c55e]',
      badge: 'Normal Behavior',
      icon: CheckCircle,
    },
    warning: {
      bg: 'bg-[#f97316]/10',
      text: 'text-[#f97316]',
      badge: 'Warning',
      icon: AlertTriangle,
    },
    anomaly: {
      bg: 'bg-[#ef4444]/10',
      text: 'text-[#ef4444]',
      badge: 'Anomaly Detected',
      icon: AlertTriangle,
    },
  }

  const config = statusConfig[status]
  const IconComponent = config.icon

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 hover:border-[#0ea5e9] transition-all duration-300 h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
          {formula && (
            <p className="text-xs text-[#64748b] font-mono">{formula}</p>
          )}
        </div>
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${config.bg}`}>
          <IconComponent size={14} className={config.text} />
          <span className={`text-xs font-medium ${config.text}`}>{config.badge}</span>
        </div>
      </div>

      {/* Gauge */}
      <div className="flex justify-center mb-6">
        <GaugeComponent
          value={metric}
          max={100}
          label={metricLabel}
          unit={unit}
          color={gaugeColor}
          size="md"
        />
      </div>

      {/* Description */}
      <p className="text-sm text-[#94a3b8] mb-4">{description}</p>

      {/* Trend indicator */}
      {trend !== undefined && (
        <div className="flex items-center gap-2 pt-4 border-t border-[#2d3d5a]">
          <TrendingUp size={16} className={trend > 0 ? 'text-[#ef4444]' : 'text-[#22c55e]'} />
          <span className={`text-sm font-medium ${trend > 0 ? 'text-[#ef4444]' : 'text-[#22c55e]'}`}>
            {trend > 0 ? '+' : ''}{trend}% last 24h
          </span>
        </div>
      )}
    </div>
  )
}

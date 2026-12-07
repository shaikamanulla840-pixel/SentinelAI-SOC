'use client'

import { useEffect, useState } from 'react'

interface GaugeComponentProps {
  value: number
  max?: number
  label: string
  unit?: string
  color?: 'green' | 'orange' | 'red' | 'cyan'
  size?: 'sm' | 'md' | 'lg'
}

export default function GaugeComponent({
  value,
  max = 100,
  label,
  unit = '',
  color = 'cyan',
  size = 'md',
}: GaugeComponentProps) {
  const [animatedValue, setAnimatedValue] = useState(0)

  useEffect(() => {
    let animationFrame: NodeJS.Timeout
    const increment = value / 30
    let current = 0

    const animate = () => {
      current += increment
      if (current >= value) {
        setAnimatedValue(value)
      } else {
        setAnimatedValue(Math.floor(current))
        animationFrame = setTimeout(animate, 30)
      }
    }

    animate()
    return () => clearTimeout(animationFrame)
  }, [value])

  const percentage = (animatedValue / max) * 100
  const circumference = 2 * Math.PI * 45

  const colorMap = {
    green: { stroke: '#22c55e', glow: 'shadow-[0_0_20px_rgba(34,197,94,0.4)]' },
    orange: { stroke: '#f97316', glow: 'shadow-[0_0_20px_rgba(249,115,22,0.4)]' },
    red: { stroke: '#ef4444', glow: 'shadow-[0_0_20px_rgba(239,68,68,0.4)]' },
    cyan: { stroke: '#06b6d4', glow: 'shadow-[0_0_20px_rgba(6,182,212,0.4)]' },
  }

  const sizeMap = {
    sm: 'w-24 h-24',
    md: 'w-32 h-32',
    lg: 'w-40 h-40',
  }

  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={`relative ${sizeMap[size]} ${colorMap[color].glow}`}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="#2d3d5a"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={colorMap[color].stroke}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-lg font-bold ${color === 'green' ? 'text-[#22c55e]' : color === 'orange' ? 'text-[#f97316]' : color === 'red' ? 'text-[#ef4444]' : 'text-[#06b6d4]'}`}>
            {animatedValue}
            {unit && <span className="text-xs">{unit}</span>}
          </div>
        </div>
      </div>
      <p className="text-sm text-[#94a3b8] text-center font-medium">{label}</p>
    </div>
  )
}

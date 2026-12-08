'use client'

import { CheckCircle } from 'lucide-react'

interface ResearchMetric {
  label: string
  value: number
  color: string
}

export default function ResearchPerformance() {
  const metrics: ResearchMetric[] = [
    {
      label: 'Precision',
      value: 95,
      color: 'from-[#0ea5e9] to-[#06b6d4]',
    },
    {
      label: 'Recall',
      value: 88,
      color: 'from-[#06b6d4] to-[#22c55e]',
    },
    {
      label: 'F1 Score',
      value: 91,
      color: 'from-[#22c55e] to-[#f97316]',
    },
  ]

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Research Results</h2>
          <p className="text-[#94a3b8]">
            Historical results reported for the associated research evaluation.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-[#94a3b8]/10 rounded-full border border-[#94a3b8]/30">
          <CheckCircle size={16} className="text-[#94a3b8]" />
          <span className="text-sm font-medium text-[#94a3b8]">Research-reported</span>
        </div>
      </div>

      <p className="mb-6 text-sm text-[#94a3b8]">
        These values are not live measurements from the current web application and are not independently verified application performance.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {metrics.map((metric) => (
          <div key={metric.label} className="space-y-4">
            <div className="flex items-end justify-between">
              <h3 className="text-lg font-bold text-white">{metric.label}</h3>
              <p className="text-2xl font-bold bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] bg-clip-text text-transparent">
                {metric.value}%
              </p>
            </div>

            <div className="h-3 bg-[#0f1725] rounded-full overflow-hidden border border-[#2d3d5a]">
              <div
                className={`h-full bg-gradient-to-r ${metric.color} rounded-full transition-all duration-1000`}
                style={{ width: `${metric.value}%` }}
              />
            </div>

            <p className="text-xs text-[#64748b]">
              Reported by the research evaluation
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

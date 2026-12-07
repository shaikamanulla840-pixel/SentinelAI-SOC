'use client'

import { CheckCircle } from 'lucide-react'

interface PerformanceMetric {
  label: string
  value: number
  benchmark: number
  color: string
}

export default function ResearchPerformance() {
  const metrics: PerformanceMetric[] = [
    {
      label: 'Precision',
      value: 95,
      benchmark: 92,
      color: 'from-[#0ea5e9] to-[#06b6d4]',
    },
    {
      label: 'Recall',
      value: 88,
      benchmark: 85,
      color: 'from-[#06b6d4] to-[#22c55e]',
    },
    {
      label: 'F1 Score',
      value: 91,
      benchmark: 88,
      color: 'from-[#22c55e] to-[#f97316]',
    },
  ]

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Research Performance</h2>
          <p className="text-[#94a3b8]">Behavioral Feature Fusion benchmarks on adversarial datasets</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-[#22c55e]/10 rounded-full border border-[#22c55e]/30">
          <CheckCircle size={16} className="text-[#22c55e]" />
          <span className="text-sm font-medium text-[#22c55e]">Production Ready</span>
        </div>
      </div>

      {/* Performance metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {metrics.map((metric) => (
          <div key={metric.label} className="space-y-4">
            <div className="flex items-end justify-between">
              <h3 className="text-lg font-bold text-white">{metric.label}</h3>
              <p className="text-2xl font-bold bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] bg-clip-text text-transparent">
                {metric.value}%
              </p>
            </div>

            {/* Main progress bar */}
            <div className="space-y-2">
              <div className="h-3 bg-[#0f1725] rounded-full overflow-hidden border border-[#2d3d5a]">
                <div
                  className={`h-full bg-gradient-to-r ${metric.color} rounded-full transition-all duration-1000`}
                  style={{ width: `${metric.value}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-[#64748b]">
                <span>Current: {metric.value}%</span>
                <span>Benchmark: {metric.benchmark}%</span>
              </div>
            </div>

            {/* Comparison bar */}
            <div className="space-y-1">
              <p className="text-xs text-[#94a3b8] font-medium">vs Benchmark</p>
              <div className="h-2 bg-[#0f1725] rounded-full overflow-hidden border border-[#2d3d5a]">
                <div
                  className="h-full bg-gradient-to-r from-[#f97316] to-[#ef4444]"
                  style={{ width: `${metric.benchmark}%` }}
                />
              </div>
              <p className={`text-xs font-medium ${metric.value > metric.benchmark ? 'text-[#22c55e]' : 'text-[#94a3b8]'}`}>
                {metric.value > metric.benchmark ? '+' : ''}{metric.value - metric.benchmark}% vs baseline
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Research metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-[#2d3d5a]">
        <div>
          <p className="text-[#94a3b8] text-sm mb-1">Dataset Size</p>
          <p className="text-xl font-bold text-[#0ea5e9]">1.2M</p>
          <p className="text-xs text-[#64748b]">Behavioral events</p>
        </div>
        <div>
          <p className="text-[#94a3b8] text-sm mb-1">Models Trained</p>
          <p className="text-xl font-bold text-[#06b6d4]">48</p>
          <p className="text-xs text-[#64748b]">Configurations</p>
        </div>
        <div>
          <p className="text-[#94a3b8] text-sm mb-1">False Positives</p>
          <p className="text-xl font-bold text-[#22c55e]">3.2%</p>
          <p className="text-xs text-[#64748b]">Reduction rate</p>
        </div>
        <div>
          <p className="text-[#94a3b8] text-sm mb-1">Processing Time</p>
          <p className="text-xl font-bold text-[#f97316]">2.3ms</p>
          <p className="text-xs text-[#64748b]">Per event</p>
        </div>
      </div>

      {/* Publications */}
      <div className="mt-8 pt-8 border-t border-[#2d3d5a]">
        <h3 className="text-sm font-bold text-white mb-4">Research Foundation</h3>
        <div className="space-y-2">
          <p className="text-xs text-[#94a3b8]">
            ✓ Based on peer-reviewed research in behavioral biometrics and anomaly detection
          </p>
          <p className="text-xs text-[#94a3b8]">
            ✓ Validated against APT campaigns and sophisticated adversarial techniques
          </p>
          <p className="text-xs text-[#94a3b8]">
            ✓ Continuously updated with new threat intelligence and emerging attack patterns
          </p>
        </div>
      </div>
    </div>
  )
}

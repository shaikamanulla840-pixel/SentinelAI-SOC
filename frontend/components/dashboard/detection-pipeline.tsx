'use client'

import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'

interface PipelineStage {
  name: string
  count: number
  icon: string
  color: string
}

interface PipelineResponse {
  stages: {
    name: string
    count: number
  }[]
  stats: {
    total_throughput: number
    bff_reduction: number | null
    detection_rate: number | null
    latency_ms: number | null
  }
}

const stageConfig: Record<
  string,
  { icon: string; color: string }
> = {
  Logs: {
    icon: '📝',
    color: 'from-[#0ea5e9] to-[#06b6d4]',
  },
  'Behavioral Features': {
    icon: '🧠',
    color: 'from-[#06b6d4] to-[#0891b2]',
  },
  'Isolation Forest': {
    icon: '🌳',
    color: 'from-[#0891b2] to-[#06d6a6]',
  },
  'Priority Engine': {
    icon: '⚡',
    color: 'from-[#22c55e] to-[#f97316]',
  },
  Alerts: {
    icon: '🚨',
    color: 'from-[#f97316] to-[#ef4444]',
  },
}

export default function DetectionPipeline() {
  const [pipeline, setPipeline] =
    useState<PipelineResponse | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchPipeline = async () => {
      try {
        const token = localStorage.getItem(
          'sentinelai_access_token'
        )

        if (!token) {
          setError(true)
          return
        }

        const response = await fetch(
          'http://127.0.0.1:8000/api/v1/dashboard/pipeline',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error(
            `Pipeline API returned ${response.status}`
          )
        }

        const data: PipelineResponse =
          await response.json()

        setPipeline(data)
      } catch (error) {
        console.error(
          'Failed to load detection pipeline:',
          error
        )
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchPipeline()
  }, [])

  if (loading) {
    return (
      <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-8">
        <h2 className="text-2xl font-bold text-white mb-2">
          Detection Pipeline
        </h2>

        <div className="h-48 flex items-center justify-center text-[#64748b]">
          Loading detection pipeline...
        </div>
      </div>
    )
  }

  if (error || !pipeline) {
    return (
      <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-8">
        <h2 className="text-2xl font-bold text-white mb-2">
          Detection Pipeline
        </h2>

        <div className="h-48 flex items-center justify-center text-[#ef4444]">
          Unable to load detection pipeline.
        </div>
      </div>
    )
  }

  const stages: PipelineStage[] =
    pipeline.stages.map((stage) => ({
      name: stage.name,
      count: stage.count,
      icon:
        stageConfig[stage.name]?.icon ?? '⚙️',
      color:
        stageConfig[stage.name]?.color ??
        'from-[#334155] to-[#475569]',
    }))

  const totalThroughput =
    pipeline.stats.total_throughput

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-8">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-white">
          Detection Pipeline
        </h2>

        <span className="flex items-center gap-2 text-xs text-[#22c55e]">
          <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          LIVE
        </span>
      </div>

      <p className="text-[#94a3b8] mb-8">
        End-to-end threat detection workflow with
        behavioral feature fusion
      </p>

      {/* Pipeline visualization */}
      <div className="overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max pb-4">
          {stages.map((stage, index) => (
            <div
              key={stage.name}
              className="flex items-center gap-2"
            >
              {/* Stage */}
              <div
                className={`relative bg-gradient-to-br ${stage.color} rounded-lg p-4 min-w-[140px] shadow-lg hover:shadow-xl transition-shadow duration-300`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="text-2xl">
                    {stage.icon}
                  </div>

                  <div className="text-center">
                    <p className="text-sm font-bold text-white">
                      {stage.name}
                    </p>

                    <p className="text-xs text-white/80 font-mono">
                      {stage.count.toLocaleString('en-US')}
                    </p>
                  </div>
                </div>

                <div className="absolute inset-0 rounded-lg bg-white/10 animate-pulse" />
              </div>

              {/* Arrow */}
              {index < stages.length - 1 && (
                <div className="flex flex-col items-center gap-1">
                  <ArrowRight
                    size={20}
                    className="text-[#0ea5e9] animate-pulse"
                  />

                  <div className="w-1 h-1 rounded-full bg-[#0ea5e9] animate-pulse" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pipeline stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-[#2d3d5a]">

        <div>
          <p className="text-[#94a3b8] text-sm mb-2">
            Total Throughput
          </p>

          <p className="text-2xl font-bold text-[#0ea5e9]">
            {totalThroughput.toLocaleString('en-US')} events
          </p>

          <p className="text-xs text-[#64748b] mt-1">
            Current processed logs
          </p>
        </div>

        <div>
          <p className="text-[#94a3b8] text-sm mb-2">
            BFF Reduction
          </p>

          <p className="text-2xl font-bold text-[#06b6d4]">
            {pipeline.stats.bff_reduction !== null
              ? `${pipeline.stats.bff_reduction}%`
              : 'N/A'}
          </p>

          <p className="text-xs text-[#64748b] mt-1">
            No measured value available
          </p>
        </div>

        <div>
          <p className="text-[#94a3b8] text-sm mb-2">
            Detection Rate
          </p>

          <p className="text-2xl font-bold text-[#22c55e]">
            {pipeline.stats.detection_rate !== null
              ? `${pipeline.stats.detection_rate}%`
              : 'N/A'}
          </p>

          <p className="text-xs text-[#64748b] mt-1">
            Based on available data
          </p>
        </div>

        <div>
          <p className="text-[#94a3b8] text-sm mb-2">
            Latency
          </p>

          <p className="text-2xl font-bold text-[#0ea5e9]">
            {pipeline.stats.latency_ms !== null
              ? `${pipeline.stats.latency_ms}ms`
              : 'N/A'}
          </p>

          <p className="text-xs text-[#64748b] mt-1">
            Measurement unavailable
          </p>
        </div>

      </div>
    </div>
  )
}
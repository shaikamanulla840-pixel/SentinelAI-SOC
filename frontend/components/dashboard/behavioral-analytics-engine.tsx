'use client'

import { useEffect, useState } from 'react'
import BehavioralAnalyticsCard from './behavioral-analytics-card'

interface BehavioralAnalyticsData {
  command_entropy: number
  exfiltration_risk: number
  isolation_forest_score: number
  behavioral_risk_index: number
  total_results: number
  anomaly_count: number
  anomaly_rate: number
}

export default function BehavioralAnalyticsEngine() {
  const [data, setData] = useState<BehavioralAnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBehavioralAnalytics = async () => {
      try {
        const token = localStorage.getItem('sentinelai_access_token')

        if (!token) {
          throw new Error('Authentication token not found')
        }

        const response = await fetch(
          'http://127.0.0.1:8000/api/v1/dashboard/behavioral-analytics',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        if (!response.ok) {
          throw new Error(
            `Failed to load behavioral analytics (${response.status})`,
          )
        }

        const result: BehavioralAnalyticsData = await response.json()
        setData(result)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load behavioral analytics',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBehavioralAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Behavioral Feature Fusion Engine
          </h2>
          <p className="text-[#94a3b8]">
            Advanced ML-powered behavioral analytics for sophisticated threat detection
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 h-80 animate-pulse"
            >
              <div className="h-5 bg-[#2d3d5a] rounded w-2/3 mb-6" />
              <div className="mx-auto h-40 w-40 rounded-full bg-[#2d3d5a]" />
              <div className="h-4 bg-[#2d3d5a] rounded w-full mt-6" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Behavioral Feature Fusion Engine
          </h2>
          <p className="text-[#94a3b8]">
            Advanced ML-powered behavioral analytics for sophisticated threat detection
          </p>
        </div>

        <div className="bg-[#1a1f3a] border border-[#ef4444]/40 rounded-lg p-6">
          <p className="text-[#ef4444] font-medium">
            Unable to load behavioral analytics
          </p>
          <p className="text-[#94a3b8] text-sm mt-2">
            {error || 'No behavioral analytics data available.'}
          </p>
        </div>
      </div>
    )
  }

  const commandStatus =
    data.command_entropy >= 70
      ? 'anomaly'
      : data.command_entropy >= 40
        ? 'warning'
        : 'normal'

  const exfiltrationStatus =
    data.exfiltration_risk >= 70
      ? 'anomaly'
      : data.exfiltration_risk >= 30
        ? 'warning'
        : 'normal'

  const isolationStatus =
    data.isolation_forest_score >= 70
      ? 'anomaly'
      : data.isolation_forest_score >= 40
        ? 'warning'
        : 'normal'

  const behavioralRiskStatus =
    data.behavioral_risk_index >= 70
      ? 'anomaly'
      : data.behavioral_risk_index >= 40
        ? 'warning'
        : 'normal'

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">
            Behavioral Feature Fusion Engine
          </h2>

          <span className="px-2 py-1 rounded-full bg-[#22c55e]/10 text-[#22c55e] text-xs font-medium">
            LIVE
          </span>
        </div>

        <p className="text-[#94a3b8]">
          Advanced ML-powered behavioral analytics for sophisticated threat detection
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <BehavioralAnalyticsCard
          title="Command Entropy"
          metric={data.command_entropy}
          metricLabel="Hcmd Score"
          gaugeColor="cyan"
          status={commandStatus}
          description="Measures the complexity and randomness of command sequences. Lower values indicate normal patterns."
          formula="Hcmd = -Σ(p(cmd) × log(p(cmd)))"
          unit=""
        />

        <BehavioralAnalyticsCard
          title="Exfiltration Risk"
          metric={data.exfiltration_risk}
          metricLabel="Exfil Score"
          gaugeColor="orange"
          status={exfiltrationStatus}
          description="Detects suspicious data transfer patterns indicative of potential data exfiltration attempts."
          formula="Exfil = weighted(volume, frequency, destination)"
          unit=""
        />

        <BehavioralAnalyticsCard
          title="Isolation Forest Score"
          metric={data.isolation_forest_score}
          metricLabel="Anomaly Score"
          gaugeColor="red"
          status={isolationStatus}
          description="Probabilistic anomaly detection using Isolation Forest on behavioral features."
          formula="IF-Score = normalized anomaly score"
          unit=""
        />

        <BehavioralAnalyticsCard
          title="Behavioral Risk Index"
          metric={data.behavioral_risk_index}
          metricLabel="Risk Level"
          gaugeColor="red"
          status={behavioralRiskStatus}
          description="Aggregate behavioral risk score combining multiple feature dimensions and anomaly indicators."
          formula="BRI = fusion(Hcmd, Exfil, IF, anomaly_rate)"
          unit=""
        />
      </div>

      <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">
            Real-time Behavioral Insights
          </h3>

          <span className="px-2 py-1 rounded-full bg-[#22c55e]/10 text-[#22c55e] text-xs font-medium">
            LIVE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0f1725] rounded-lg p-4 border border-[#2d3d5a]">
            <p className="text-[#94a3b8] text-sm mb-2">
              Behavior Changes Detected
            </p>
            <p className="text-2xl font-bold text-[#06b6d4]">
              {data.total_results.toLocaleString('en-US')}
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              Processed behavioral events
            </p>
          </div>

          <div className="bg-[#0f1725] rounded-lg p-4 border border-[#2d3d5a]">
            <p className="text-[#94a3b8] text-sm mb-2">
              Anomalies Flagged
            </p>
            <p className="text-2xl font-bold text-[#ef4444]">
              {data.anomaly_count.toLocaleString('en-US')}
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              {data.anomaly_rate}% of analyzed events
            </p>
          </div>

          <div className="bg-[#0f1725] rounded-lg p-4 border border-[#2d3d5a]">
            <p className="text-[#94a3b8] text-sm mb-2">
              Anomaly Rate
            </p>
            <p className="text-2xl font-bold text-[#ef4444]">
              {data.anomaly_rate.toFixed(1)}%
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              Current detection ratio
            </p>
          </div>

          <div className="bg-[#0f1725] rounded-lg p-4 border border-[#2d3d5a]">
            <p className="text-[#94a3b8] text-sm mb-2">
              Behavioral Risk
            </p>
            <p className="text-2xl font-bold text-[#f97316]">
              {data.behavioral_risk_index.toFixed(1)}
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              Composite risk index
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
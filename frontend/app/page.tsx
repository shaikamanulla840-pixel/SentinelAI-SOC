'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAccessToken } from '@/lib/auth'

import Sidebar from '@/components/sidebar'
import Navbar from '@/components/navbar'
import MetricCard from '@/components/dashboard/metric-card'
import AnomalyChart from '@/components/dashboard/anomaly-chart'
import AlertSeverityChart from '@/components/dashboard/alert-severity-chart'
import UserRiskChart from '@/components/dashboard/user-risk-chart'
import HostsChart from '@/components/dashboard/hosts-chart'
import AlertsTable from '@/components/dashboard/alerts-table'
import ThreatSeverityChart from '@/components/dashboard/threat-severity-chart'
import ActivityHeatmap from '@/components/dashboard/activity-heatmap'
import ThreatTimeline from '@/components/dashboard/threat-timeline'
import BehavioralAnalyticsEngine from '@/components/dashboard/behavioral-analytics-engine'
import DetectionPipeline from '@/components/dashboard/detection-pipeline'
import ResearchPerformance from '@/components/dashboard/research-performance'

import {
  Activity,
  AlertTriangle,
  Zap,
  TrendingUp,
} from 'lucide-react'

interface DashboardSummary {
  total_logs: number
  total_log_entries: number
  total_anomalies: number
  open_alerts: number
  open_incidents: number
  high_priority_alerts: number
  critical_priority_alerts: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function Home() {
  const router = useRouter()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
  const fetchDashboardSummary = async () => {
    try {
      setLoading(true)
      setError(null)

      const token = localStorage.getItem(
        'sentinelai_access_token'
      )

      if (!token) {
        router.replace('/login')
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/api/v1/dashboard/summary`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        }
      )

      if (response.status === 401) {
        localStorage.removeItem(
          'sentinelai_access_token'
        )

        router.replace('/login')
        return
      }

      if (!response.ok) {
        throw new Error(
          `Dashboard API returned ${response.status}`
        )
      }

      const data: DashboardSummary =
        await response.json()

      setSummary(data)
    } catch (err) {
      console.error(
        'Failed to load dashboard summary:',
        err
      )

      setError(
        'Unable to load live dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  fetchDashboardSummary()
}, [router])
 
  /*
   * Keep the existing dashboard design intact.
   * Only the data source is now connected to FastAPI.
   */
  const totalLogsProcessed = summary?.total_log_entries ?? 0
  const threatsDetected = summary?.total_anomalies ?? 0
  const criticalAlerts = summary?.critical_priority_alerts ?? 0
  const activeIncidents = summary?.open_incidents ?? 0

  return (
    <div className="flex h-screen bg-[#0a0e27]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col">
        {/* Navbar */}
        <Navbar />

        {/* Dashboard Content */}
        <main className="flex-1 overflow-auto mt-16 p-6">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">
                Security Operations Center
              </h1>

              <p className="text-[#94a3b8]">
                Enterprise-grade threat intelligence and incident response
              </p>

              {error && (
                <p className="mt-2 text-sm text-[#ef4444]">
                  {error}
                </p>
              )}

              {loading && (
                <p className="mt-2 text-sm text-[#64748b]">
                  Loading live security metrics...
                </p>
              )}
            </div>

            {/* Animated KPI Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

              <MetricCard
                title="Total Logs Processed"
                value={totalLogsProcessed}
                icon={<Activity size={24} />}
                status="normal"
                subtitle="Processed log entries"
              />

              <MetricCard
                title="Threats Detected"
                value={threatsDetected}
                icon={<AlertTriangle size={24} />}
                status="warning"
                subtitle="Detected anomalies"
              />

              <MetricCard
                title="Critical Alerts"
                value={criticalAlerts}
                icon={<Zap size={24} />}
                status="critical"
                subtitle="Require action"
              />

              <MetricCard
                title="Active Incidents"
                value={activeIncidents}
                icon={<TrendingUp size={24} />}
                status="warning"
                subtitle="In progress"
              />

            </div>

            {/* Threat Severity & Activity Heatmap */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ThreatSeverityChart />
              <ActivityHeatmap />
            </div>

            {/* Timeline & Original Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              <div className="lg:col-span-1">
                <ThreatTimeline />
              </div>

              <div className="lg:col-span-2">
                <div className="grid grid-cols-2 gap-6">
                  <AnomalyChart />
                  <AlertSeverityChart />
                  <UserRiskChart />
                  <HostsChart />
                </div>
              </div>

            </div>

            {/* Behavioral Feature Fusion Section */}
            <div className="border-t border-[#2d3d5a] pt-8">
              <BehavioralAnalyticsEngine />
            </div>

            {/* Detection Pipeline */}
            <div>
              <DetectionPipeline />
            </div>

            {/* Research Performance */}
            <div>
              <ResearchPerformance />
            </div>

            {/* Alerts Table */}
            <div>
              <AlertsTable />
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}
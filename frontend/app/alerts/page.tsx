'use client'

import { useEffect, useState } from 'react'
import {
  AlertCircle,
  RefreshCw,
  ShieldAlert,
  Clock,
  User,
  Server,
  Loader2,
  CheckCircle2,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
const TOKEN_KEY = 'sentinelai_access_token'

type Alert = {
  id: string
  title?: string
  description?: string
  priority?: string
  status?: string
  risk_score?: number
  created_at?: string
  timestamp?: string
  user?: string
  username?: string
  host?: string
  hostname?: string
  log_timestamp?: string
  severity?: string
  message?: string

}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const fetchAlerts = async (isRefresh = false) => {
    const token = localStorage.getItem(TOKEN_KEY)

    if (!token) {
      setError('Not authenticated. Please sign in again.')
      setLoading(false)
      return
    }

    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/alerts`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
          cache: 'no-store',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            'Authentication expired. Please sign in again.'
          )
        }

        throw new Error(
          data?.detail || 'Failed to load alerts.'
        )
      }

      const alertData = Array.isArray(data)
        ? data
        : data?.items || data?.alerts || []

      setAlerts(alertData)
    } catch (err) {
      console.error('Failed to load alerts:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load alerts.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  const formatDate = (value?: string) => {
    if (!value) return 'Unknown'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return value
    }

    return date.toLocaleString()
  }

  const getPriorityClass = (priority?: string) => {
    switch (priority?.toUpperCase()) {
      case 'CRITICAL':
        return 'bg-red-500/15 text-red-400 border-red-500/30'

      case 'HIGH':
        return 'bg-orange-500/15 text-orange-400 border-orange-500/30'

      case 'MEDIUM':
        return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30'

      case 'LOW':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30'

      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30'
    }
  }

  const getStatusClass = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'open':
        return 'text-red-400'

      case 'resolved':
      case 'closed':
        return 'text-green-400'

      case 'investigating':
        return 'text-yellow-400'

      default:
        return 'text-slate-400'
    }
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white ml-64 p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <ShieldAlert
                  size={27}
                  className="text-red-400"
                />
              </div>

              <div>
                <h1 className="text-3xl font-bold">
                  Security Alerts
                </h1>

                <p className="text-[#94a3b8] mt-1">
                  Monitor and investigate detected security anomalies.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => fetchAlerts(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1a1f3a] border border-[#2d3d5a] text-[#cbd5e1] hover:border-[#0ea5e9]/50 hover:text-[#0ea5e9] disabled:opacity-50 transition-colors"
          >
            {refreshing ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={18} />
            )}

            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">

          <SummaryCard
            title="Total Alerts"
            value={alerts.length}
            icon={<ShieldAlert size={20} />}
          />

          <SummaryCard
            title="Open"
            value={
              alerts.filter(
                (alert) =>
                  alert.status?.toLowerCase() === 'open'
              ).length
            }
            icon={<AlertCircle size={20} />}
          />

          <SummaryCard
            title="High / Critical"
            value={
              alerts.filter((alert) =>
                ['HIGH', 'CRITICAL'].includes(
                  alert.priority?.toUpperCase() || ''
                )
              ).length
            }
            icon={<ShieldAlert size={20} />}
          />

          <SummaryCard
            title="Resolved"
            value={
              alerts.filter((alert) =>
                ['resolved', 'closed'].includes(
                  alert.status?.toLowerCase() || ''
                )
              ).length
            }
            icon={<CheckCircle2 size={20} />}
          />

        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-start gap-3">
            <AlertCircle
              size={20}
              className="text-red-400 mt-0.5 shrink-0"
            />

            <div>
              <p className="font-medium text-red-400">
                Unable to load alerts
              </p>

              <p className="text-sm text-red-300/80 mt-1">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-2xl p-12 flex flex-col items-center justify-center">
            <Loader2
              size={32}
              className="text-[#0ea5e9] animate-spin"
            />

            <p className="text-[#94a3b8] mt-4">
              Loading security alerts...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && alerts.length === 0 && (
          <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-2xl p-12 text-center">
            <CheckCircle2
              size={42}
              className="mx-auto text-green-400"
            />

            <h2 className="text-xl font-semibold mt-4">
              No Security Alerts
            </h2>

            <p className="text-[#64748b] mt-2">
              No alerts have been generated yet.
            </p>
          </div>
        )}

        {/* Alerts Table */}
        {!loading && alerts.length > 0 && (
          <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-2xl overflow-hidden">

            <div className="px-6 py-5 border-b border-[#2d3d5a]">
              <h2 className="text-lg font-semibold">
                Detected Alerts
              </h2>

              <p className="text-sm text-[#64748b] mt-1">
                Live data from the SentinelAI alert service.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">

                <thead>
                  <tr className="border-b border-[#2d3d5a] text-left">
                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Alert
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Priority
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Risk
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Status
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      User
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Host
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Time
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {alerts.map((alert) => (
                    <tr
                      key={alert.id}
                      className="border-b border-[#1e293b] hover:bg-[#121b2d] transition-colors"
                    >

                      {/* Alert */}
                      <td className="px-6 py-5 min-w-[280px]">
                        <div className="flex items-start gap-3">

                          <div className="mt-1">
                            <ShieldAlert
                              size={18}
                              className="text-red-400"
                            />
                          </div>

                          <div>
                            <p className="font-medium text-white">
                              {alert.title ||
                                'Security Alert'}
                            </p>

                            {alert.description && (
                              <p className="text-sm text-[#64748b] mt-1 max-w-md">
                                {alert.description}
                              </p>
                            )}
                          </div>

                        </div>
                      </td>

                      {/* Priority */}
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full border text-xs font-semibold ${getPriorityClass(
                            alert.priority
                          )}`}
                        >
                          {alert.priority || 'UNKNOWN'}
                        </span>
                      </td>

                      {/* Risk */}
                      <td className="px-6 py-5">
                        <span className="font-semibold">
                          {typeof alert.risk_score === 'number'
                            ? alert.risk_score.toFixed(2)
                            : '—'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <span
                          className={`capitalize font-medium ${getStatusClass(
                            alert.status
                          )}`}
                        >
                          {alert.status || 'Unknown'}
                        </span>
                      </td>

                      {/* User */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-[#cbd5e1]">
                          <User
                            size={16}
                            className="text-[#64748b]"
                          />

                          <span>
                            {alert.user || 'Unknown'}
                          </span>
                        </div>
                      </td>

                      {/* Host */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-[#cbd5e1]">
                          <Server
                            size={16}
                            className="text-[#64748b]"
                          />

                          <span>
                           {alert.host || 'Unknown'}
                          </span>
                        </div>
                      </td>

                      {/* Time */}
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-[#94a3b8] text-sm">
                          <Clock
                            size={15}
                            className="text-[#64748b]"
                          />

                          {formatDate(
                            alert.created_at ||
                              alert.timestamp
                          )}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </div>
        )}

      </div>
    </main>
  )
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-xl p-5">

      <div className="flex items-center justify-between">
        <span className="text-sm text-[#64748b]">
          {title}
        </span>

        <div className="text-[#0ea5e9]">
          {icon}
        </div>
      </div>

      <p className="text-2xl font-bold mt-3">
        {value}
      </p>

    </div>
  )
}
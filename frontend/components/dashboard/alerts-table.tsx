'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'

interface Alert {
  id: string
  title: string
  description: string
  risk_score: number
  priority: string
  status: string
  timestamp: string
  user: string | null
  host: string | null
  message: string
}

const API_BASE_URL = 'http://127.0.0.1:8000'

const severityColors = {
  CRITICAL: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
  },
  HIGH: {
    bg: 'bg-orange-500/10',
    text: 'text-orange-400',
    border: 'border-orange-500/20',
  },
  MEDIUM: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    border: 'border-yellow-500/20',
  },
  LOW: {
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    border: 'border-green-500/20',
  },
}

export default function AlertsTable() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = localStorage.getItem(
          'sentinelai_access_token'
        )

        if (!token) {
          throw new Error('Authentication token not found.')
        }

        const response = await fetch(
          `${API_BASE_URL}/api/v1/dashboard/recent-alerts`,
          {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
          }
        )

        if (!response.ok) {
          throw new Error(
            `Recent alerts API returned ${response.status}`
          )
        }

        const data: Alert[] = await response.json()

        setAlerts(data)
      } catch (err) {
        console.error(
          'Failed to load recent alerts:',
          err
        )

        setError('Unable to load recent alerts.')
      } finally {
        setLoading(false)
      }
    }

    fetchRecentAlerts()
  }, [])

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)

    if (Number.isNaN(date.getTime())) {
      return timestamp
    }

    return date.toLocaleString()
  }

  const getSeverityStyle = (priority: string) => {
    const normalized = priority.toUpperCase()

    return (
      severityColors[
        normalized as keyof typeof severityColors
      ] || severityColors.LOW
    )
  }

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg overflow-hidden col-span-4">

      {/* Header */}
      <div className="p-6 border-b border-[#2d3d5a]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Recent Alerts
            </h3>

            <p className="text-xs text-[#64748b] mt-1">
              Live security alerts from SentinelAI
            </p>
          </div>

          {!loading && (
            <span className="text-xs text-[#94a3b8]">
              {alerts.length} alert{alerts.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="flex items-center gap-3 text-[#94a3b8] text-sm">
            <div className="w-4 h-4 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin" />
            Loading recent alerts...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex items-center justify-center gap-3 py-16 text-[#ef4444] text-sm">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && alerts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <CheckCircle2
            size={32}
            className="text-[#22c55e] mb-3"
          />

          <p className="text-[#e2e8f0] text-sm font-medium">
            No active alerts
          </p>

          <p className="text-[#64748b] text-xs mt-1">
            SentinelAI has not detected any recent alerts.
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && !error && alerts.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">

            <thead>
              <tr className="border-b border-[#2d3d5a]">
                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  Timestamp
                </th>

                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  User
                </th>

                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  Host
                </th>

                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  Alert
                </th>

                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  Priority
                </th>

                <th className="px-6 py-3 text-left text-[#94a3b8] font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {alerts.map((alert) => {
                const colors = getSeverityStyle(
                  alert.priority
                )

                const isOpen =
                  alert.status.toLowerCase() === 'open'

                return (
                  <tr
                    key={alert.id}
                    className="border-b border-[#2d3d5a]/50 hover:bg-[#0f1725]/50 transition-colors"
                  >

                    {/* Timestamp */}
                    <td className="px-6 py-4 text-[#e2e8f0] font-mono text-xs whitespace-nowrap">
                      {formatTimestamp(alert.timestamp)}
                    </td>

                    {/* User */}
                    <td className="px-6 py-4 text-[#e2e8f0]">
                      {alert.user || 'Unknown'}
                    </td>

                    {/* Host */}
                    <td className="px-6 py-4 text-[#0ea5e9]">
                      {alert.host || 'Unknown'}
                    </td>

                    {/* Alert */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-[#e2e8f0] font-medium">
                          {alert.title}
                        </p>

                        <p className="text-[#64748b] text-xs mt-1 max-w-xs truncate">
                          {alert.message || alert.description}
                        </p>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}
                      >
                        {alert.priority}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        {isOpen ? (
                          <>
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />

                            <span className="text-red-400">
                              Open
                            </span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2
                              size={16}
                              className="text-green-400"
                            />

                            <span className="text-green-400">
                              {alert.status}
                            </span>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                )
              })}
            </tbody>

          </table>
        </div>
      )}
    </div>
  )
}
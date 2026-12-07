'use client'

import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldAlert,
  User,
  Server,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
const TOKEN_KEY = 'sentinelai_access_token'

type Incident = {
  id: string
  title?: string
  description?: string
  status?: string
  priority?: string
  severity?: string
  created_at?: string
  updated_at?: string
  user?: string
  host?: string
  alert_id?: string
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const getToken = () => {
    if (typeof window === 'undefined') {
      return null
    }

    return localStorage.getItem(TOKEN_KEY)
  }

  const fetchIncidents = async (isRefresh = false) => {
    const token = getToken()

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
        `${API_BASE_URL}/incidents`,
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
          data?.detail || 'Failed to load incidents.'
        )
      }

      const incidentData = Array.isArray(data)
        ? data
        : data?.items || data?.incidents || []

      setIncidents(incidentData)
    } catch (err) {
      console.error('Failed to load incidents:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load incidents.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const updateIncidentStatus = async (
    incidentId: string,
    status: string
  ) => {
    const token = getToken()

    if (!token) {
      setError('Not authenticated. Please sign in again.')
      return
    }

    setUpdatingId(incidentId)
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/incidents/${incidentId}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            status,
          }),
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
          data?.detail || 'Failed to update incident.'
        )
      }

      setIncidents((current) =>
        current.map((incident) =>
          incident.id === incidentId
            ? {
                ...incident,
                ...data,
                status: data?.status || status,
              }
            : incident
        )
      )
    } catch (err) {
      console.error('Failed to update incident:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update incident.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  useEffect(() => {
    fetchIncidents()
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

      case 'in_progress':
  return 'text-yellow-400'

      case 'resolved':
      case 'closed':
        return 'text-green-400'

      default:
        return 'text-slate-400'
    }
  }

  const openCount = incidents.filter(
    (incident) =>
      incident.status?.toLowerCase() === 'open'
  ).length

  const investigatingCount = incidents.filter(
    (incident) =>
      incident.status?.toLowerCase() === 'in_progress'
  ).length

  const resolvedCount = incidents.filter(
    (incident) =>
      ['resolved', 'closed'].includes(
        incident.status?.toLowerCase() || ''
      )
  ).length

  const highPriorityCount = incidents.filter(
    (incident) =>
      ['HIGH', 'CRITICAL'].includes(
        incident.priority?.toUpperCase() || ''
      )
  ).length

  return (
    <main className="min-h-screen bg-[#080d18] text-white ml-64 p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
                <ShieldAlert
                  size={27}
                  className="text-orange-400"
                />
              </div>

              <div>
                <h1 className="text-3xl font-bold">
                  Security Incidents
                </h1>

                <p className="text-[#94a3b8] mt-1">
                  Investigate and manage security incidents.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => fetchIncidents(true)}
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

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">

          <SummaryCard
            title="Total Incidents"
            value={incidents.length}
            icon={<ShieldAlert size={20} />}
          />

          <SummaryCard
            title="Open"
            value={openCount}
            icon={<AlertCircle size={20} />}
          />

          <SummaryCard
            title="Investigating"
            value={investigatingCount}
            icon={<Clock size={20} />}
          />

          <SummaryCard
            title="Resolved"
            value={resolvedCount}
            icon={<CheckCircle2 size={20} />}
          />

        </div>

        {/* High Priority Indicator */}
        {highPriorityCount > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-orange-500/30 bg-orange-500/10 flex items-center gap-3">
            <ShieldAlert
              size={20}
              className="text-orange-400"
            />

            <p className="text-sm text-orange-300">
              {highPriorityCount} high or critical priority incident
              {highPriorityCount === 1 ? '' : 's'} require attention.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-start gap-3">
            <AlertCircle
              size={20}
              className="text-red-400 mt-0.5 shrink-0"
            />

            <div>
              <p className="font-medium text-red-400">
                Unable to load incidents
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
              Loading security incidents...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && incidents.length === 0 && (
          <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-2xl p-12 text-center">
            <CheckCircle2
              size={42}
              className="mx-auto text-green-400"
            />

            <h2 className="text-xl font-semibold mt-4">
              No Security Incidents
            </h2>

            <p className="text-[#64748b] mt-2">
              No incidents have been created yet.
            </p>
          </div>
        )}

        {/* Incidents */}
        {!loading && incidents.length > 0 && (
          <div className="bg-[#0f1725] border border-[#2d3d5a] rounded-2xl overflow-hidden">

            <div className="px-6 py-5 border-b border-[#2d3d5a]">
              <h2 className="text-lg font-semibold">
                Incident Queue
              </h2>

              <p className="text-sm text-[#64748b] mt-1">
                Live incident data from the SentinelAI backend.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">

                <thead>
                  <tr className="border-b border-[#2d3d5a] text-left">
                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Incident
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Priority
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
                      Created
                    </th>

                    <th className="px-6 py-4 text-xs uppercase tracking-wider text-[#64748b]">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {incidents.map((incident) => (
                    <tr
                      key={incident.id}
                      className="border-b border-[#1e293b] hover:bg-[#121b2d] transition-colors"
                    >

                      {/* Incident */}
                      <td className="px-6 py-5 min-w-[280px]">
                        <div className="flex items-start gap-3">

                          <ShieldAlert
                            size={18}
                            className="text-orange-400 mt-1"
                          />

                          <div>
                            <p className="font-medium text-white">
                              {incident.title ||
                                'Security Incident'}
                            </p>

                            {incident.description && (
                              <p className="text-sm text-[#64748b] mt-1 max-w-md">
                                {incident.description}
                              </p>
                            )}
                          </div>

                        </div>
                      </td>

                      {/* Priority */}
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full border text-xs font-semibold ${getPriorityClass(
                            incident.priority
                          )}`}
                        >
                          {incident.priority || 'UNKNOWN'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <span
                          className={`capitalize font-medium ${getStatusClass(
                            incident.status
                          )}`}
                        >
                          {incident.status || 'Unknown'}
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
                            {incident.user || 'Unknown'}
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
                            {incident.host || 'Unknown'}
                          </span>
                        </div>
                      </td>

                      {/* Created */}
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-[#94a3b8] text-sm">
                          <Clock
                            size={15}
                            className="text-[#64748b]"
                          />

                          {formatDate(
                            incident.created_at
                          )}
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-5">
                        <select
                          value={incident.status || 'open'}
                          disabled={
                            updatingId === incident.id
                          }
                          onChange={(event) =>
                            updateIncidentStatus(
                              incident.id,
                              event.target.value
                            )
                          }
                          className="bg-[#0b1220] border border-[#2d3d5a] rounded-lg px-3 py-2 text-sm text-[#cbd5e1] outline-none focus:border-[#0ea5e9] disabled:opacity-50"
                        >
                         <option value="open">
  Open
                         </option>

<option value="in_progress">
  In Progress
</option>

<option value="resolved">
  Resolved
</option> 
                       </select>

                        {updatingId === incident.id && (
                          <Loader2
                            size={14}
                            className="inline-block ml-2 text-[#0ea5e9] animate-spin"
                          />
                        )}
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
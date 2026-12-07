'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ShieldAlert, Activity, Bell } from 'lucide-react'

interface TimelineEvent {
  id: string
  timestamp: string
  severity: string | null
  user: string | null
  host: string | null
  message: string
  is_anomaly: boolean
  anomaly_score: number | null
  alert_id: string | null
  alert_title: string | null
  alert_priority: string | null
  alert_status: string | null
}

const API_BASE_URL = 'http://127.0.0.1:8000'

const severityStyles: Record<
  string,
  {
    dot: string
    text: string
    border: string
    background: string
  }
> = {
  CRITICAL: {
    dot: 'bg-[#ef4444]',
    text: 'text-[#ef4444]',
    border: 'border-[#ef4444]/30',
    background: 'bg-[#ef4444]/10',
  },
  ERROR: {
    dot: 'bg-[#ef4444]',
    text: 'text-[#ef4444]',
    border: 'border-[#ef4444]/30',
    background: 'bg-[#ef4444]/10',
  },
  WARNING: {
    dot: 'bg-[#f97316]',
    text: 'text-[#f97316]',
    border: 'border-[#f97316]/30',
    background: 'bg-[#f97316]/10',
  },
  INFO: {
    dot: 'bg-[#0ea5e9]',
    text: 'text-[#0ea5e9]',
    border: 'border-[#0ea5e9]/30',
    background: 'bg-[#0ea5e9]/10',
  },
}

function getSeverityStyle(severity: string | null) {
  return (
    severityStyles[severity?.toUpperCase() || 'INFO'] ||
    severityStyles.INFO
  )
}

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getEventTitle(event: TimelineEvent) {
  if (event.alert_title) {
    return event.alert_title
  }

  if (event.is_anomaly) {
    return 'Anomalous Security Event'
  }

  return event.message
}

function getEventDescription(event: TimelineEvent) {
  if (event.is_anomaly && event.alert_priority) {
    return `${event.severity || 'UNKNOWN'} severity anomaly • ${event.alert_priority} priority alert`
  }

  return `${event.severity || 'UNKNOWN'} security event`
}

export default function ThreatTimeline() {
  const [events, setEvents] = useState<TimelineEvent[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = localStorage.getItem(
          'sentinelai_access_token'
        )

        if (!token) {
          throw new Error('Authentication required.')
        }

        const response = await fetch(
          `${API_BASE_URL}/api/v1/dashboard/timeline`,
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
            `Timeline API returned ${response.status}`
          )
        }

        const data: TimelineEvent[] = await response.json()

        setEvents(data)
      } catch (err) {
        console.error('Failed to load threat timeline:', err)

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load threat timeline.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchTimeline()
  }, [])

  const toggleExpand = (id: string) => {
    setExpandedId(
      expandedId === id ? null : id
    )
  }

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Threat Timeline
          </h3>

          <p className="text-xs text-[#64748b] mt-1">
            Recent security events
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#22c55e]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
          LIVE
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-10 text-center">
          <Activity
            size={24}
            className="mx-auto text-[#0ea5e9] animate-pulse mb-3"
          />

          <p className="text-sm text-[#64748b]">
            Loading security events...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-10 text-center">
          <ShieldAlert
            size={26}
            className="mx-auto text-[#ef4444] mb-3"
          />

          <p className="text-sm text-[#ef4444]">
            {error}
          </p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && events.length === 0 && (
        <div className="py-10 text-center">
          <Activity
            size={26}
            className="mx-auto text-[#64748b] mb-3"
          />

          <p className="text-sm text-[#94a3b8]">
            No security events detected
          </p>

          <p className="text-xs text-[#64748b] mt-1">
            No timeline activity is available.
          </p>
        </div>
      )}

      {/* Timeline */}
      {!loading && !error && events.length > 0 && (
        <div className="space-y-3 relative before:absolute before:left-4 before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-[#ef4444] before:via-[#0ea5e9] before:to-transparent pl-12">

          {events.map((event) => {
            const colors = getSeverityStyle(event.severity)
            const isExpanded =
              expandedId === event.id

            return (
              <div
                key={event.id}
                className="relative"
              >

                {/* Timeline dot */}
                <div
                  className={`
                    absolute -left-[29px] top-1.5
                    w-6 h-6 rounded-full
                    ${colors.dot}
                    ring-4 ring-[#1a1f3a]
                    transition-all duration-300
                    ${event.is_anomaly
                      ? 'scale-110 shadow-[0_0_15px_rgba(239,68,68,0.6)]'
                      : ''
                    }
                  `}
                />

                <button
                  onClick={() =>
                    toggleExpand(event.id)
                  }
                  className={`
                    w-full text-left
                    transition-all duration-300
                    rounded-lg border
                    ${colors.border}
                    ${colors.background}
                    p-4
                    hover:border-[#0ea5e9]
                  `}
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex-1 min-w-0">

                      <div className="flex items-center gap-2">

                        {event.is_anomaly && (
                          <ShieldAlert
                            size={14}
                            className="text-[#ef4444] shrink-0"
                          />
                        )}

                        {event.alert_id && (
                          <Bell
                            size={14}
                            className="text-[#f97316] shrink-0"
                          />
                        )}

                        <p className="text-[#e2e8f0] font-semibold text-sm truncate">
                          {getEventTitle(event)}
                        </p>

                      </div>

                      <p className="text-[#94a3b8] text-xs mt-1">
                        {getEventDescription(event)}
                      </p>

                    </div>

                    <div className="flex items-center gap-2 shrink-0">

                      <span className={`text-xs font-mono ${colors.text}`}>
                        {formatTime(event.timestamp)}
                      </span>

                      <ChevronDown
                        size={16}
                        className={`
                          ${colors.text}
                          transition-transform duration-300
                          ${isExpanded ? 'rotate-180' : ''}
                        `}
                      />

                    </div>

                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-[#2d3d5a]">

                      <div className="grid grid-cols-2 gap-3 text-xs">

                        <div>
                          <p className="text-[#64748b]">
                            Severity
                          </p>

                          <p className={`font-medium mt-1 ${colors.text}`}>
                            {event.severity || 'UNKNOWN'}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#64748b]">
                            Event Type
                          </p>

                          <p className="text-[#e2e8f0] mt-1">
                            {event.is_anomaly
                              ? 'ANOMALY'
                              : 'NORMAL'}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#64748b]">
                            User
                          </p>

                          <p className="text-[#e2e8f0] mt-1">
                            {event.user || 'Unknown'}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#64748b]">
                            Host
                          </p>

                          <p className="text-[#e2e8f0] mt-1">
                            {event.host || 'Unknown'}
                          </p>
                        </div>

                      </div>

                      <div className="mt-3">
                        <p className="text-[#64748b] text-xs">
                          Log Message
                        </p>

                        <p className="text-[#cbd5e1] text-xs mt-1 break-words">
                          {event.message}
                        </p>
                      </div>

                      {event.anomaly_score !== null && (
                        <div className="mt-3">
                          <p className="text-[#64748b] text-xs">
                            Isolation Forest Score
                          </p>

                          <p className={`text-xs font-mono mt-1 ${
                            event.is_anomaly
                              ? 'text-[#ef4444]'
                              : 'text-[#94a3b8]'
                          }`}>
                            {event.anomaly_score.toFixed(6)}
                          </p>
                        </div>
                      )}

                      {event.alert_id && (
                        <div className="mt-3 p-3 rounded-lg bg-[#0f1725] border border-[#2d3d5a]">

                          <div className="flex items-center justify-between">

                            <div>
                              <p className="text-[#64748b] text-xs">
                                Alert
                              </p>

                              <p className="text-[#e2e8f0] text-xs font-medium mt-1">
                                {event.alert_title}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-[#64748b] text-xs">
                                Priority
                              </p>

                              <p className="text-[#f97316] text-xs font-semibold mt-1">
                                {event.alert_priority}
                              </p>
                            </div>

                          </div>

                          <div className="mt-2">

                            <span className="inline-flex items-center gap-1.5 text-xs text-[#22c55e]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
                              {event.alert_status}
                            </span>

                          </div>

                        </div>
                      )}

                    </div>
                  )}

                </button>

              </div>
            )
          })}

        </div>
      )}

      <div className="mt-6 pt-4 border-t border-[#2d3d5a]">

        <button className="w-full text-sm text-[#0ea5e9] hover:text-[#06b6d4] transition-colors font-medium">
          View Full Timeline →
        </button>

      </div>

    </div>
  )
}
'use client'

import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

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

interface ChartPoint {
  time: string
  events: number
  anomalies: number
  alerts: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AnomalyChart() {
  const [data, setData] = useState<ChartPoint[]>([])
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

        const events: TimelineEvent[] =
          await response.json()

        const buckets = new Map<
          string,
          ChartPoint
        >()

        for (const event of events) {
          const date = new Date(event.timestamp)

          const bucket = new Date(date)
          bucket.setMinutes(0, 0, 0)

          const key = bucket.toISOString()

          if (!buckets.has(key)) {
            buckets.set(key, {
              time: formatTime(bucket.toISOString()),
              events: 0,
              anomalies: 0,
              alerts: 0,
            })
          }

          const point = buckets.get(key)!

          point.events += 1

          if (event.is_anomaly) {
            point.anomalies += 1
          }

          if (event.alert_id) {
            point.alerts += 1
          }
        }

        const chartData = Array.from(
          buckets.entries()
        )
          .sort(
            ([a], [b]) =>
              new Date(a).getTime() -
              new Date(b).getTime()
          )
          .map(([, point]) => point)

        setData(chartData)
      } catch (err) {
        console.error(
          'Failed to load anomaly trend:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load anomaly trend.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchTimeline()
  }, [])

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 col-span-2">

      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Anomaly Trend
          </h3>

          <p className="text-xs text-[#64748b] mt-1">
            Real-time activity from SentinelAI
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#22c55e]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
          LIVE
        </div>
      </div>

      {loading && (
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-sm text-[#64748b]">
            Loading anomaly data...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-sm text-[#ef4444]">
            {error}
          </p>
        </div>
      )}

      {!loading &&
        !error &&
        data.length === 0 && (
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-[#94a3b8]">
                No activity data available
              </p>

              <p className="text-xs text-[#64748b] mt-1">
                The anomaly trend will appear when
                security events are processed.
              </p>
            </div>
          </div>
        )}

      {!loading &&
        !error &&
        data.length > 0 && (
          <>
            <ResponsiveContainer
              width="100%"
              height={300}
            >
              <LineChart
                data={data}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#2d3d5a"
                />

                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tick={{
                    fill: '#64748b',
                    fontSize: 11,
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  tick={{
                    fill: '#64748b',
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1725',
                    border:
                      '1px solid #2d3d5a',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                  }}
                  labelStyle={{
                    color: '#94a3b8',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="events"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{
                    fill: '#0ea5e9',
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  name="Events"
                  animationDuration={800}
                />

                <Line
                  type="monotone"
                  dataKey="anomalies"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{
                    fill: '#ef4444',
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  name="Anomalies"
                  animationDuration={800}
                />

                <Line
                  type="monotone"
                  dataKey="alerts"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={{
                    fill: '#f97316',
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  name="Alerts"
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="flex items-center justify-center gap-6 mt-4 text-xs">

              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0ea5e9]" />
                <span className="text-[#94a3b8]">
                  Events
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                <span className="text-[#94a3b8]">
                  Anomalies
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f97316]" />
                <span className="text-[#94a3b8]">
                  Alerts
                </span>
              </div>

            </div>
          </>
        )}

    </div>
  )
}
'use client'

import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface AlertPriorityPoint {
  priority: string
  count: number
}

interface ChartPoint {
  hour: string
  critical: number
  high: number
  medium: number
  low: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'

const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export default function AlertSeverityChart() {
  const [data, setData] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAlertPriority = async () => {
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
          `${API_BASE_URL}/api/v1/dashboard/alert-priority`,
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
            `Alert priority API returned ${response.status}`
          )
        }

        const result: AlertPriorityPoint[] =
          await response.json()

        const counts: Record<string, number> = {
          CRITICAL: 0,
          HIGH: 0,
          MEDIUM: 0,
          LOW: 0,
        }

        result.forEach((item) => {
          const priority = item.priority?.toUpperCase()

          if (priority && priority in counts) {
            counts[priority] = item.count
          }
        })

        setData([
          {
            hour: 'Current',
            critical: counts.CRITICAL,
            high: counts.HIGH,
            medium: counts.MEDIUM,
            low: counts.LOW,
          },
        ])
      } catch (err) {
        console.error(
          'Failed to load alert priority data:',
          err
        )

        setError('Unable to load alert severity data.')
      } finally {
        setLoading(false)
      }
    }

    fetchAlertPriority()
  }, [])

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 col-span-2">
      <h3 className="text-lg font-semibold text-white mb-4">
        Alert Severity Distribution
      </h3>

      {loading && (
        <div className="h-[300px] flex items-center justify-center text-[#64748b] text-sm">
          Loading alert severity data...
        </div>
      )}

      {error && (
        <div className="h-[300px] flex items-center justify-center text-[#ef4444] text-sm">
          {error}
        </div>
      )}

      {!loading && !error && (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#2d3d5a"
            />

            <XAxis
              dataKey="hour"
              stroke="#64748b"
            />

            <YAxis
              stroke="#64748b"
              allowDecimals={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1725',
                border: '1px solid #2d3d5a',
                borderRadius: '8px',
              }}
            />

            <Legend />

            <Bar
              dataKey="critical"
              name="Critical"
              stackId="a"
              fill="#ef4444"
            />

            <Bar
              dataKey="high"
              name="High"
              stackId="a"
              fill="#f97316"
            />

            <Bar
              dataKey="medium"
              name="Medium"
              stackId="a"
              fill="#eab308"
            />

            <Bar
              dataKey="low"
              name="Low"
              stackId="a"
              fill="#22c55e"
            />
          </BarChart>
        </ResponsiveContainer>
      )}

      {!loading && !error && (
        <div className="mt-4 grid grid-cols-4 gap-3 text-center">
          <div>
            <p className="text-xs text-[#94a3b8]">
              Critical
            </p>
            <p className="text-lg font-bold text-[#ef4444]">
              {data[0]?.critical ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#94a3b8]">
              High
            </p>
            <p className="text-lg font-bold text-[#f97316]">
              {data[0]?.high ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#94a3b8]">
              Medium
            </p>
            <p className="text-lg font-bold text-[#eab308]">
              {data[0]?.medium ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#94a3b8]">
              Low
            </p>
            <p className="text-lg font-bold text-[#22c55e]">
              {data[0]?.low ?? 0}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
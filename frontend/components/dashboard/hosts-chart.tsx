'use client'

import { useEffect, useState } from 'react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface HostAnomaly {
  host: string
  anomalies: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function HostsChart() {
  const [data, setData] = useState<HostAnomaly[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHostAnomalies = async () => {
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
          `${API_BASE_URL}/api/v1/dashboard/hosts`,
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
            `Hosts API returned ${response.status}`
          )
        }

        const result: HostAnomaly[] = await response.json()

        setData(result)
      } catch (err) {
        console.error(
          'Failed to load host anomaly data:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load host anomaly data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchHostAnomalies()
  }, [])

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Top Anomalous Hosts
          </h3>

          <p className="text-xs text-[#64748b] mt-1">
            Hosts ranked by detected anomalies
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#22c55e]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
          LIVE
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-sm text-[#64748b]">
            Loading host anomaly data...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-[#ef4444]">
              Unable to load host data.
            </p>

            <p className="text-xs text-[#64748b] mt-1">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading &&
        !error &&
        data.length === 0 && (
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-[#94a3b8]">
                No host anomaly data available
              </p>

              <p className="text-xs text-[#64748b] mt-1">
                Host rankings will appear when anomalies are detected.
              </p>
            </div>
          </div>
        )}

      {/* Chart */}
      {!loading &&
        !error &&
        data.length > 0 && (
          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 30,
                left: 90,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#2d3d5a"
              />

              <XAxis
                type="number"
                stroke="#64748b"
                allowDecimals={false}
              />

              <YAxis
                dataKey="host"
                type="category"
                stroke="#64748b"
                width={80}
                tick={{
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f1725',
                  border: '1px solid #2d3d5a',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                }}
                formatter={(value) => [
                  Number(value),
                  'Anomalies',
                ]}
              />

              <Bar
                dataKey="anomalies"
                fill="#06b6d4"
                radius={[0, 8, 8, 0]}
                animationDuration={800}
                name="Anomalies"
              />
            </BarChart>
          </ResponsiveContainer>
        )}

      {/* Footer */}
      {!loading &&
        !error &&
        data.length > 0 && (
          <div className="mt-3 flex justify-center">
            <p className="text-xs text-[#64748b]">
              Showing top anomalous hosts
            </p>
          </div>
        )}
    </div>
  )
}
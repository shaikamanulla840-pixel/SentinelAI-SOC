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

interface UserRisk {
  user: string
  risk: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function UserRiskChart() {
  const [data, setData] = useState<UserRisk[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserRisk = async () => {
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
          `${API_BASE_URL}/api/v1/dashboard/user-risk`,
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
            `User risk API returned ${response.status}`
          )
        }

        const result: UserRisk[] = await response.json()

        setData(result)
      } catch (err) {
        console.error(
          'Failed to load user risk data:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load user risk data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchUserRisk()
  }, [])

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">
            User Risk Rankings
          </h3>

          <p className="text-xs text-[#64748b] mt-1">
            Behavioral risk analysis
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
            Loading user risk data...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-[#ef4444]">
              Unable to load user risk data.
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
                No user risk data available
              </p>

              <p className="text-xs text-[#64748b] mt-1">
                Risk rankings will appear when user activity is processed.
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
                left: 80,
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
                domain={[0, 100]}
                allowDecimals={true}
              />

              <YAxis
                dataKey="user"
                type="category"
                stroke="#64748b"
                width={70}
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
                  `${Number(value).toFixed(2)}`,
                  'Risk Score',
                ]}
              />

              <Bar
                dataKey="risk"
                fill="#f97316"
                radius={[0, 8, 8, 0]}
                animationDuration={800}
                name="Risk Score"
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
              Risk score range: 0–100
            </p>
          </div>
        )}
    </div>
  )
}
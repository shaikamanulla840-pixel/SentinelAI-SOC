'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useEffect, useState } from 'react'

const API_BASE_URL = 'http://127.0.0.1:8000'

const COLORS: Record<string, string> = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#eab308',
  Low: '#22c55e',
}

interface BackendSeverity {
  severity: string
  count: number
}

interface SeverityItem {
  name: string
  value: number
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f1725] border border-[#2d3d5a] rounded p-2">
        <p className="text-[#e2e8f0] text-sm font-medium">
          {payload[0].name}
        </p>

        <p className="text-[#0ea5e9] text-sm">
          {payload[0].value} threats
        </p>
      </div>
    )
  }

  return null
}

export default function ThreatSeverityChart() {
  const [data, setData] = useState<SeverityItem[]>([
    { name: 'Critical', value: 0 },
    { name: 'High', value: 0 },
    { name: 'Medium', value: 0 },
    { name: 'Low', value: 0 },
  ])

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSeverity = async () => {
      try {
        const token = localStorage.getItem(
          'sentinelai_access_token'
        )

        if (!token) {
          console.error('No authentication token found.')
          return
        }

        const response = await fetch(
          `${API_BASE_URL}/api/v1/dashboard/severity`,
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
            `Severity API returned ${response.status}`
          )
        }

        const result: BackendSeverity[] =
          await response.json()

        const severityCounts: Record<string, number> = {
          Critical: 0,
          High: 0,
          Medium: 0,
          Low: 0,
        }

        result.forEach((item) => {
          const severity =
            item.severity.toUpperCase()

          if (severity === 'ERROR') {
            severityCounts.Critical += item.count
          } else if (severity === 'WARNING') {
            severityCounts.High += item.count
          } else if (severity === 'MEDIUM') {
            severityCounts.Medium += item.count
          } else if (severity === 'INFO') {
            severityCounts.Low += item.count
          }
        })

        setData([
          {
            name: 'Critical',
            value: severityCounts.Critical,
          },
          {
            name: 'High',
            value: severityCounts.High,
          },
          {
            name: 'Medium',
            value: severityCounts.Medium,
          },
          {
            name: 'Low',
            value: severityCounts.Low,
          },
        ])
      } catch (error) {
        console.error(
          'Failed to load severity distribution:',
          error
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSeverity()
  }, [])

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

      <h3 className="text-lg font-semibold text-white mb-6">
        Threat Severity Distribution
      </h3>

      <div className="flex flex-col items-center">

        <ResponsiveContainer width="100%" height={250}>
          <PieChart>

            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[entry.name]}
                />
              ))}
            </Pie>

            <Tooltip
              content={<CustomTooltip />}
            />

          </PieChart>
        </ResponsiveContainer>

        <div className="mt-6 w-full">

          <p className="text-[#94a3b8] text-sm font-medium mb-4">
            {loading
              ? 'Loading threat severity...'
              : `Total Threats: ${total.toLocaleString()}`}
          </p>

          <div className="grid grid-cols-2 gap-4">

            {data.map((item) => {
              const percentage =
                total > 0
                  ? Math.round(
                      (item.value / total) * 100
                    )
                  : 0

              return (
                <div
                  key={item.name}
                  className="flex items-center gap-2"
                >

                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        COLORS[item.name],
                    }}
                  />

                  <div>
                    <p className="text-[#e2e8f0] text-xs font-medium">
                      {item.name}
                    </p>

                    <p className="text-[#64748b] text-xs">
                      {item.value} ({percentage}%)
                    </p>
                  </div>

                </div>
              )
            })}

          </div>
        </div>

      </div>
    </div>
  )
}
'use client'

import { useEffect, useState } from 'react'

interface HeatmapCell {
  hour: number
  day: string
  value: number
}

const API_BASE_URL = 'http://127.0.0.1:8000'
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = Array.from({ length: 24 }, (_, i) => i)

const getHeatmapColor = (value: number, maxValue: number): string => {
  if (value === 0) return 'bg-[#1a2332]/50'

  const percentage = maxValue > 0 ? value / maxValue : 0

  if (percentage < 0.2) return 'bg-[#0ea5e9]/20'
  if (percentage < 0.4) return 'bg-[#0ea5e9]/40'
  if (percentage < 0.6) return 'bg-[#0ea5e9]/60'
  if (percentage < 0.8) return 'bg-[#f97316]/40'

  return 'bg-[#ef4444]/50'
}

export default function ActivityHeatmap() {
  const [data, setData] = useState<HeatmapCell[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        const token = localStorage.getItem('sentinelai_access_token')

        if (!token) {
          setError(true)
          return
        }

        const response = await fetch(
          `${API_BASE_URL}/api/v1/dashboard/activity-heatmap`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch activity heatmap')
        }

        const result: HeatmapCell[] = await response.json()
        setData(result)
      } catch (err) {
        console.error('Activity heatmap error:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchHeatmap()
  }, [])

  const maxValue = Math.max(...data.map((cell) => cell.value), 1)

  const getCellValue = (day: string, hour: number) => {
    return data.find((cell) => cell.day === day && cell.hour === hour)?.value ?? 0
  }

  return (
    <div className="bg-[#1a1f3a] border border-[#2d3d5a] rounded-lg p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">
          24x7 Activity Heatmap
        </h3>

        <span className="text-xs text-[#22c55e] flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          LIVE
        </span>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-[#64748b]">
          Loading activity data...
        </div>
      ) : error ? (
        <div className="h-64 flex items-center justify-center text-[#ef4444]">
          Unable to load activity data.
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-[#64748b]">
          No activity data available.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="flex gap-1 mb-2">
              <div className="w-12 flex-shrink-0" />

              {hours.map((hour) => (
                <div
                  key={`hour-${hour}`}
                  className="flex-shrink-0 w-8 text-center text-[#64748b] text-xs"
                >
                  {hour.toString().padStart(2, '0')}
                </div>
              ))}
            </div>

            {days.map((day) => (
              <div key={day} className="flex gap-1 mb-1">
                <div className="w-12 flex-shrink-0 flex items-center">
                  <span className="text-[#94a3b8] text-xs font-medium">
                    {day}
                  </span>
                </div>

                {hours.map((hour) => {
                  const value = getCellValue(day, hour)

                  return (
                    <div
                      key={`${day}-${hour}`}
                      className={`flex-shrink-0 w-8 h-8 rounded-sm transition-all duration-300 cursor-pointer hover:ring-2 hover:ring-[#0ea5e9] hover:scale-110 ${getHeatmapColor(
                        value,
                        maxValue
                      )}`}
                      title={`${day} ${hour.toString().padStart(2, '0')}:00 - ${value} events`}
                    />
                  )
                })}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-[#94a3b8] text-xs font-medium">
              Activity Level:
            </span>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-[#1a2332]/50" />
              <span className="text-[#64748b] text-xs">None</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-[#0ea5e9]/40" />
              <span className="text-[#64748b] text-xs">Medium</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-[#f97316]/40" />
              <span className="text-[#64748b] text-xs">High</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-[#ef4444]/50" />
              <span className="text-[#64748b] text-xs">Critical</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"

type Indicator = {
  id: string
  indicator_type: string
  value: string
  threat_type: string | null
  severity: string
  confidence: number
  source: string
  description: string | null
  first_seen: string
  last_seen: string
  is_active: boolean
  created_at: string
  updated_at: string
}

const API_BASE = "http://127.0.0.1:8000/api/v1"

export default function ThreatIntelligencePage() {
  const [indicators, setIndicators] = useState<Indicator[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [form, setForm] = useState({
    indicator_type: "ip",
    value: "",
    threat_type: "",
    severity: "medium",
    confidence: "0.80",
    source: "manual",
    description: "",
    is_active: true,
  })

  const getToken = () => {
    if (typeof window === "undefined") return ""
    return localStorage.getItem("sentinelai_access_token") || ""
  }

  const loadIndicators = async () => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(`${API_BASE}/threat-intelligence`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to load threat indicators.")
      }

      const data = await response.json()
      setIndicators(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load indicators.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIndicators()
  }, [])

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(`${API_BASE}/threat-intelligence`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          indicator_type: form.indicator_type,
          value: form.value.trim(),
          threat_type: form.threat_type.trim() || null,
          severity: form.severity,
          confidence: Number(form.confidence),
          source: form.source.trim() || "manual",
          description: form.description.trim() || null,
          is_active: form.is_active,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || "Failed to create threat indicator.")
      }

      setIndicators((current) => [data, ...current])
      setSuccess("Threat indicator added successfully.")

      setForm({
        indicator_type: "ip",
        value: "",
        threat_type: "",
        severity: "medium",
        confidence: "0.80",
        source: "manual",
        description: "",
        is_active: true,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create indicator.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this threat indicator?")) return

    try {
      setError("")
      setSuccess("")

      const response = await fetch(`${API_BASE}/threat-intelligence/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.detail || "Failed to delete indicator.")
      }

      setIndicators((current) => current.filter((indicator) => indicator.id !== id))
      setSuccess("Threat indicator deleted.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete indicator.")
    }
  }

  const activeCount = indicators.filter((indicator) => indicator.is_active).length
  const highCount = indicators.filter(
    (indicator) =>
      indicator.severity.toLowerCase() === "high" ||
      indicator.severity.toLowerCase() === "critical"
  ).length

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Threat Intelligence
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage indicators of compromise and threat intelligence data.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total Indicators</p>
            <p className="mt-2 text-3xl font-bold">{indicators.length}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Active Indicators</p>
            <p className="mt-2 text-3xl font-bold">{activeCount}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">High / Critical</p>
            <p className="mt-2 text-3xl font-bold">{highCount}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold">Add Indicator</h2>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Indicator Type
                </label>
                <select
                  value={form.indicator_type}
                  onChange={(e) =>
                    setForm({ ...form, indicator_type: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="ip">IP Address</option>
                  <option value="domain">Domain</option>
                  <option value="url">URL</option>
                  <option value="hash">File Hash</option>
                  <option value="email">Email</option>
                  <option value="hostname">Hostname</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Indicator Value
                </label>
                <input
                  required
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="e.g. 185.220.101.45"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Threat Type
                </label>
                <input
                  value={form.threat_type}
                  onChange={(e) =>
                    setForm({ ...form, threat_type: e.target.value })
                  }
                  placeholder="e.g. C2, Malware, Phishing"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm text-slate-400">
                    Severity
                  </label>
                  <select
                    value={form.severity}
                    onChange={(e) =>
                      setForm({ ...form, severity: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm text-slate-400">
                    Confidence
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={form.confidence}
                    onChange={(e) =>
                      setForm({ ...form, confidence: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Source
                </label>
                <input
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="manual"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the indicator..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                />
                Active indicator
              </label>

              <button
                type="submit"
                disabled={saving || !form.value.trim()}
                className="w-full rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Adding..." : "Add Indicator"}
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-800 p-5">
              <div>
                <h2 className="text-lg font-semibold">Indicator Database</h2>
                <p className="text-sm text-slate-400">
                  Known indicators of compromise.
                </p>
              </div>

              <button
                onClick={loadIndicators}
                disabled={loading}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            {success && (
              <div className="mx-5 mt-4 rounded-lg border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
                {success}
              </div>
            )}

            {error && (
              <div className="mx-5 mt-4 rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Value</th>
                    <th className="px-5 py-4">Threat</th>
                    <th className="px-5 py-4">Severity</th>
                    <th className="px-5 py-4">Confidence</th>
                    <th className="px-5 py-4">Source</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Loading indicators...
                      </td>
                    </tr>
                  ) : indicators.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        No threat indicators found.
                      </td>
                    </tr>
                  ) : (
                    indicators.map((indicator) => (
                      <tr
                        key={indicator.id}
                        className="border-b border-slate-800/70 hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-4 font-medium uppercase">
                          {indicator.indicator_type}
                        </td>

                        <td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-cyan-300">
                          {indicator.value}
                        </td>

                        <td className="px-5 py-4 text-slate-300">
                          {indicator.threat_type || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs capitalize">
                            {indicator.severity}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {(indicator.confidence * 100).toFixed(0)}%
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {indicator.source}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={
                              indicator.is_active
                                ? "text-emerald-400"
                                : "text-slate-500"
                            }
                          >
                            {indicator.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => handleDelete(indicator.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

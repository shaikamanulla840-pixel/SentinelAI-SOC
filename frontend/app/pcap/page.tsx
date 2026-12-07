'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
const TOKEN_KEY = 'sentinelai_access_token'

type PCAPFile = {
  id: string
  original_filename: string
  file_size: number
  status: string
  source_type: string
  storage_key: string
  created_at: string
}

export default function PCAPUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pcaps, setPcaps] = useState<PCAPFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const getToken = (): string | null => {
    if (typeof window === 'undefined') {
      return null
    }

    return localStorage.getItem(TOKEN_KEY)
  }

  const loadPCAPs = async () => {
    const token = getToken()

    if (!token) {
      setError('Authentication token not found. Please log in again.')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/pcaps`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data: unknown = await response.json()

      if (!response.ok) {
        const detail =
          typeof data === 'object' &&
          data !== null &&
          'detail' in data
            ? String((data as { detail: unknown }).detail)
            : 'Failed to load PCAP files.'

        throw new Error(detail)
      }

      setPcaps(data as PCAPFile[])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while loading PCAP files.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadPCAPs()
  }, [])

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null

    setFile(selectedFile)
    setMessage('')
    setError('')

    if (selectedFile && selectedFile.size > 50 * 1024 * 1024) {
      setError('PCAP file must be 50 MB or smaller.')
      setFile(null)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a PCAP file first.')
      return
    }

    const extension = file.name.toLowerCase()

    if (!extension.endsWith('.pcap') && !extension.endsWith('.pcapng')) {
      setError('Only .pcap and .pcapng files are supported.')
      return
    }

    const token = getToken()

    if (!token) {
      setError('Authentication token not found. Please log in again.')
      return
    }

    setIsUploading(true)
    setError('')
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/pcaps/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data: unknown = await response.json()

      if (!response.ok) {
        const detail =
          typeof data === 'object' &&
          data !== null &&
          'detail' in data
            ? String((data as { detail: unknown }).detail)
            : 'PCAP upload failed.'

        throw new Error(detail)
      }

      const uploaded = data as PCAPFile

      setMessage(`PCAP "${uploaded.original_filename}" uploaded successfully.`)
      setFile(null)

      await loadPCAPs()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected upload error occurred.'
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#050b14] text-white p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <Upload className="text-cyan-400" size={24} />
            </div>

            <h1 className="text-3xl font-bold">PCAP Upload</h1>
          </div>

          <p className="text-[#94a3b8]">
            Upload packet capture files for future network traffic analysis.
          </p>
        </div>

        <section className="rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
          <div className="border-2 border-dashed border-[#2d3d5a] rounded-xl p-8 text-center">
            <Upload className="mx-auto mb-4 text-cyan-400" size={40} />

            <h2 className="text-xl font-semibold mb-2">
              Select Packet Capture
            </h2>

            <p className="text-sm text-[#94a3b8] mb-2">
              Supported formats: .pcap and .pcapng
            </p>

            <p className="text-xs text-[#64748b] mb-6">
              Maximum file size: 50 MB
            </p>

            <input
              id="pcap-file"
              type="file"
              accept=".pcap,.pcapng"
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor="pcap-file"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#334155] bg-[#111827] px-5 py-3 text-sm font-medium hover:bg-[#172033]"
            >
              <FileText size={18} />
              Choose PCAP File
            </label>

            {file ? (
              <div className="mt-6 rounded-lg bg-[#111827] border border-[#334155] p-4 text-left">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-[#94a3b8]">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <FileText className="text-cyan-400 shrink-0" size={22} />
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload PCAP
                </>
              )}
            </button>
          </div>

          {message ? (
            <div className="mt-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 flex items-start gap-3">
              <CheckCircle
                size={20}
                className="text-green-400 mt-0.5 shrink-0"
              />

              <p className="text-green-400 font-medium">{message}</p>
            </div>
          ) : null}

          {error ? (
            <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 flex items-start gap-3">
              <AlertCircle
                size={20}
                className="text-red-400 mt-0.5 shrink-0"
              />

              <p className="text-red-400">{error}</p>
            </div>
          ) : null}
        </section>

        <section className="mt-6 rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold">Uploaded PCAP Files</h2>
              <p className="text-sm text-[#94a3b8] mt-1">
                PCAP files uploaded to SentinelAI storage.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadPCAPs()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#334155] px-4 py-2 text-sm hover:bg-[#111827] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-10 text-[#94a3b8]">
              <Loader2 size={22} className="animate-spin mr-2" />
              Loading PCAP files...
            </div>
          ) : pcaps.length === 0 ? (
            <div className="text-center py-10 text-[#64748b]">
              No PCAP files uploaded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2d3d5a] text-left text-[#94a3b8]">
                    <th className="px-4 py-3">File</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {pcaps.map((pcap) => (
                    <tr
                      key={pcap.id}
                      className="border-b border-[#1e293b] hover:bg-[#0f172a]"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <FileText
                            size={18}
                            className="text-cyan-400 shrink-0"
                          />

                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-xs">
                              {pcap.original_filename}
                            </p>

                            <p className="text-xs text-[#64748b] truncate max-w-xs">
                              {pcap.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-[#cbd5e1]">
                        {(pcap.file_size / 1024 / 1024).toFixed(2)} MB
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-400">
                          {pcap.status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-[#cbd5e1]">
                        {pcap.source_type}
                      </td>

                      <td className="px-4 py-4 text-[#94a3b8]">
                        {new Date(pcap.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

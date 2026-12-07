'use client'

import { useState, type ChangeEvent } from 'react'
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  Zap,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
const TOKEN_KEY = 'sentinelai_access_token'

type UploadResult = {
  id: string
  original_filename: string
  file_size: number
  status: string
  source_type: string
  storage_key: string
  created_at: string
}

type ProcessResult = {
  log_id: string
  status: string
  entries_created: number
}

export default function LogUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [logId, setLogId] = useState<string | null>(null)
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [processResult, setProcessResult] = useState<ProcessResult | null>(null)

  const getToken = (): string | null => {
    if (typeof window === 'undefined') {
      return null
    }

    return localStorage.getItem(TOKEN_KEY)
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null

    setFile(selectedFile)
    setError('')
    setMessage('')
    setLogId(null)
    setUploadResult(null)
    setProcessResult(null)
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a log file first.')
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
    setUploadResult(null)
    setProcessResult(null)
    setLogId(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/logs/upload`, {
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
            : 'Log upload failed.'

        throw new Error(detail)
      }

      const result = data as UploadResult

      setUploadResult(result)
      setLogId(result.id)
      setMessage(`Log "${result.original_filename}" uploaded successfully.`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unexpected upload error occurred.'
      )
    } finally {
      setIsUploading(false)
    }
  }

  const handleProcess = async () => {
    if (!logId) {
      setError('No uploaded log is available for processing.')
      return
    }

    const token = getToken()

    if (!token) {
      setError('Authentication token not found. Please log in again.')
      return
    }

    setIsProcessing(true)
    setError('')
    setMessage('')
    setProcessResult(null)

    try {
      const response = await fetch(`${API_BASE_URL}/logs/${logId}/process`, {
        method: 'POST',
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
            : 'Log processing failed.'

        throw new Error(detail)
      }

      const result = data as ProcessResult

      setProcessResult(result)
      setMessage(
        `Log processed successfully. ${result.entries_created} entries created.`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected processing error occurred.'
      )
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#050b14] text-white p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <FileText className="text-cyan-400" size={24} />
            </div>

            <h1 className="text-3xl font-bold">Log Upload</h1>
          </div>

          <p className="text-[#94a3b8]">
            Upload security logs and send them through the SentinelAI detection
            pipeline.
          </p>
        </div>

        <section className="rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
          <div className="border-2 border-dashed border-[#2d3d5a] rounded-xl p-8 text-center">
            <Upload className="mx-auto mb-4 text-cyan-400" size={40} />

            <h2 className="text-xl font-semibold mb-2">
              Select Security Log
            </h2>

            <p className="text-sm text-[#94a3b8] mb-6">
              Supported text-based log files such as .log and .txt
            </p>

            <input
              id="log-file"
              type="file"
              accept=".log,.txt,.csv"
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor="log-file"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#334155] bg-[#111827] px-5 py-3 text-sm font-medium hover:bg-[#172033]"
            >
              <FileText size={18} />
              Choose Log File
            </label>

            {file && (
              <div className="mt-6 rounded-lg bg-[#111827] border border-[#334155] p-4 text-left">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-[#94a3b8]">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>

                  <FileText className="text-cyan-400 shrink-0" size={22} />
                </div>
              </div>
            )}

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
                  Upload Log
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

              <p className="font-medium text-green-400">{message}</p>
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

        {logId ? (
          <section className="mt-6 rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="text-yellow-400" size={20} />
                  <h2 className="text-xl font-semibold">
                    Process Uploaded Log
                  </h2>
                </div>

                <p className="text-sm text-[#94a3b8] break-all">
                  Log ID: {logId}
                </p>
              </div>

              <button
                type="button"
                onClick={handleProcess}
                disabled={isProcessing}
                className="inline-flex items-center gap-2 rounded-lg bg-purple-500 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Run Detection
                  </>
                )}
              </button>
            </div>
          </section>
        ) : null}

        {uploadResult ? (
          <section className="mt-6 rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
            <h2 className="text-lg font-semibold mb-4">
              Upload Result
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">Status</p>
                <p className="mt-1 font-semibold">{uploadResult.status}</p>
              </div>

              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">File Size</p>
                <p className="mt-1 font-semibold">
                  {(uploadResult.file_size / 1024).toFixed(2)} KB
                </p>
              </div>

              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">Source</p>
                <p className="mt-1 font-semibold">
                  {uploadResult.source_type}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {processResult ? (
          <section className="mt-6 rounded-xl bg-[#0b1220] border border-[#2d3d5a] p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="text-green-400" size={22} />
              <h2 className="text-lg font-semibold">
                Detection Pipeline Complete
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">Pipeline Status</p>
                <p className="mt-1 font-semibold">{processResult.status}</p>
              </div>

              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">Entries Created</p>
                <p className="mt-1 text-2xl font-bold text-cyan-400">
                  {processResult.entries_created}
                </p>
              </div>

              <div className="rounded-lg bg-[#111827] p-4">
                <p className="text-xs text-[#94a3b8]">Log ID</p>
                <p className="mt-1 font-mono text-xs break-all">
                  {processResult.log_id}
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}

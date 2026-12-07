'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Activity,
  AlertTriangle,
  Fingerprint,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        `${API_BASE_URL}/api/v1/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || 'Authentication failed.'
        )
      }

      if (!data?.access_token) {
        throw new Error('Authentication succeeded but no access token was returned.')
      }

      localStorage.setItem(
        'sentinelai_access_token',
        data.access_token
      )

      router.replace('/')
    } catch (err) {
      console.error('Login failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the authentication service.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0e27] text-white relative overflow-hidden">

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(#0ea5e9 1px, transparent 1px), linear-gradient(90deg, #0ea5e9 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      {/* Ambient glow */}
      <div className="absolute top-[-180px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#0ea5e9]/10 blur-[120px]" />

      <div className="relative min-h-screen flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          {/* Brand */}
          <div className="text-center mb-8">

            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0ea5e9]/10 border border-[#0ea5e9]/30 shadow-[0_0_35px_rgba(14,165,233,0.25)] mb-5">
              <Shield
                size={34}
                className="text-[#0ea5e9]"
              />
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              SentinelAI
            </h1>

            <p className="mt-2 text-[#94a3b8] text-sm">
              Security Operations Center
            </p>
          </div>

          {/* Login card */}
          <div className="bg-[#1a1f3a]/95 backdrop-blur-xl border border-[#2d3d5a] rounded-2xl p-7 shadow-[0_20px_70px_rgba(0,0,0,0.4)]">

            <div className="mb-7">
              <h2 className="text-xl font-semibold">
                Analyst Sign In
              </h2>

              <p className="text-sm text-[#64748b] mt-1">
                Authenticate to access the security console.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#cbd5e1] mb-2"
                >
                  Email address
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="analyst@sentinelai.local"
                    className="w-full h-12 pl-10 pr-4 rounded-lg bg-[#0f1725] border border-[#2d3d5a] text-white placeholder:text-[#475569] outline-none transition-all focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
                    disabled={loading}
                  />

                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[#cbd5e1] mb-2"
                >
                  Password
                </label>

                <div className="relative">

                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
                  />

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Enter your password"
                    className="w-full h-12 pl-10 pr-12 rounded-lg bg-[#0f1725] border border-[#2d3d5a] text-white placeholder:text-[#475569] outline-none transition-all focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-white transition-colors"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-4 py-3">
                  <AlertTriangle
                    size={18}
                    className="text-[#ef4444] mt-0.5 shrink-0"
                  />

                  <p className="text-sm text-[#fca5a5]">
                    {error}
                  </p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-lg bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-all shadow-[0_0_25px_rgba(14,165,233,0.2)] hover:shadow-[0_0_35px_rgba(14,165,233,0.35)] flex items-center justify-center gap-2"
              >

                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Fingerprint size={18} />
                    Sign In to SOC
                  </>
                )}

              </button>

            </form>

            {/* Security status */}
            <div className="mt-7 pt-5 border-t border-[#2d3d5a]">

              <div className="flex items-center justify-between text-xs">

                <div className="flex items-center gap-2 text-[#94a3b8]">
                  <Activity
                    size={14}
                    className="text-[#22c55e]"
                  />
                  Authentication service
                </div>

                <span className="flex items-center gap-1.5 text-[#22c55e]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                  Online
                </span>

              </div>

            </div>

          </div>

          {/* Footer */}
          <div className="text-center mt-6">

            <p className="text-xs text-[#475569]">
              SentinelAI SOC • Authorized personnel only
            </p>

            <p className="text-[11px] text-[#334155] mt-2">
              AI-Powered Log Anomaly Detection
            </p>

          </div>

        </div>

      </div>
    </main>
  )
}
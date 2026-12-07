'use client'

import {
  LayoutDashboard,
  Upload,
  AlertCircle,
  Zap,
  BookOpen,
  BarChart3,
  Sparkles,
  Settings,
  ChevronDown,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Upload, label: 'Log Upload', href: '/logs' },
  { icon: Upload, label: 'PCAP Upload', href: '/pcap' },
  { icon: AlertCircle, label: 'Alerts', href: '/alerts' },
  { icon: Zap, label: 'Incidents', href: '/incidents' },
  { icon: BookOpen, label: 'Threat Intelligence', href: '/threat-intelligence' },
  { icon: BarChart3, label: 'Reports', href: '/reports' },
  { icon: Sparkles, label: 'AI Copilot', href: '/ai-copilot' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(true)
  const pathname = usePathname()

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-[#0f1725] border-r border-[#2d3d5a] transition-all duration-300 flex flex-col z-50 ${
        isExpanded ? 'w-64' : 'w-20'
      }`}
    >
      {/* Logo Section */}
      <div className="h-16 border-b border-[#2d3d5a] flex items-center justify-between px-4">
        {isExpanded && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#0ea5e9] to-[#06b6d4] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">SA</span>
            </div>

            <span className="text-lg font-bold text-white">
              SentinelAI
            </span>
          </div>
        )}

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-[#1a1f3a] rounded transition-colors"
          aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <ChevronDown
            size={20}
            className={`text-[#06b6d4] transition-transform ${
              isExpanded ? 'rotate-90' : '-rotate-90'
            }`}
          />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-2 py-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#1a1f3a] text-[#0ea5e9] border-l-2 border-[#0ea5e9]'
                    : 'text-[#94a3b8] hover:bg-[#1a1f3a] hover:text-[#0ea5e9]'
                }`}
              >
                <item.icon size={20} className="flex-shrink-0" />

                {isExpanded && (
                  <span className="text-sm">
                    {item.label}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[#2d3d5a] p-4">
        {isExpanded && (
          <div className="text-xs text-[#64748b]">
            <p className="font-semibold">Status: Active</p>
            <p className="mt-1">v1.0.0</p>
          </div>
        )}
      </div>
    </aside>
  )
}
'use client'

import { Search, Bell, User } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="fixed top-0 right-0 left-64 h-16 bg-[#1a1f3a] border-b border-[#2d3d5a] flex items-center justify-between px-6 z-40">
      {/* Search Bar */}
      <div className="flex-1 flex items-center gap-2 bg-[#0f1725] rounded-lg px-4 py-2 max-w-md">
        <Search size={18} className="text-[#64748b]" />
        <input
          type="text"
          placeholder="Search alerts, hosts, users..."
          className="bg-transparent text-sm text-white placeholder-[#64748b] outline-none flex-1"
        />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 ml-6">
        {/* Notifications */}
        <button className="relative p-2 hover:bg-[#2d3d5a] rounded-lg transition-colors">
          <Bell size={20} className="text-[#94a3b8] hover:text-[#0ea5e9]" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Profile */}
        <button className="flex items-center gap-2 p-2 hover:bg-[#2d3d5a] rounded-lg transition-colors">
          <div className="w-8 h-8 bg-gradient-to-br from-[#0ea5e9] to-[#06b6d4] rounded-full flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <span className="text-sm text-[#94a3b8] hover:text-white">Analyst</span>
        </button>
      </div>
    </nav>
  )
}

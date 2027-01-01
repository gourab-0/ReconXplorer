'use client'

import { useState } from "react"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, User, Info, ChevronDown } from 'lucide-react'
import { useSidebar } from '@/context/sidebar-context'

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/scan', label: 'Scan', icon: Search },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/about', label: 'About', icon: Info },
]

export function Sidebar() {
  const pathname = usePathname()
  const { isExpanded, setIsExpanded } = useSidebar()

  return (
    <aside className="hidden">
    </aside>
  )
}

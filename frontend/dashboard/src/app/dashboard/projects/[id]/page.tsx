'use client'

import RequireAuth from "@/components/auth/RequireAuth"
import { useParams } from "next/navigation"

export default function ProjectDetail() {
  const params = useParams()
  return (
    <RequireAuth>
      <div className="p-8 text-white">
        <h1 className="text-2xl font-bold mb-4">Project Details</h1>
        <p className="text-gray-400">Project ID: {params?.id}</p>
      </div>
    </RequireAuth>
  )
}

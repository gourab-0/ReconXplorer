/**
 * Admin Layout with Auth Guard
 * Protects admin routes and ensures only admins can access
 */

"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/admin/layout/AdminLayout";
import { LoadingState } from "@/components/admin/common/LoadingState";
import { getCurrentUser } from "@/lib/api";

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:3000";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayoutWrapper({ children }: AdminLayoutProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const user = await getCurrentUser();
        if (user?.is_admin) {
          setIsAdmin(true);
          setIsLoading(false);
        } else {
          window.location.href = `${DASHBOARD_URL}/login?error=admin_required`;
        }
      } catch (error) {
        console.error("Admin auth verification failed:", error);
        window.location.href = `${DASHBOARD_URL}/login?error=unauthorized`;
      }
    };

    checkAdminStatus();
  }, [router]);

  // Loading Gate
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black/95">
        <LoadingState message="Verifying admin credentials..." fullScreen={false} />
      </div>
    );
  }

  // Not Admin Redirect (handled in useEffect)
  if (!isAdmin) {
    return null;
  }

  // Render Admin Layout
  return <AdminLayout>{children}</AdminLayout>;
}

"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { BarChart3, Film, Ticket, Users, Home } from "lucide-react"

interface AdminLayoutProps {
  children: React.ReactNode
  title: string
}

const navigation = [
  { name: "Dashboard", href: "/admin", icon: BarChart3 },
  { name: "Movies", href: "/admin/movies", icon: Film },
  { name: "Bookings", href: "/admin/bookings", icon: Ticket },
  { name: "Users", href: "/admin/users", icon: Users },
]

export function AdminLayout({ children, title }: AdminLayoutProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-card border-r min-h-screen">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-8">
              <Film className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">Admin Panel</span>
            </div>

            <nav className="space-y-2">
              <Button variant="ghost" asChild className="w-full justify-start">
                <Link href="/">
                  <Home className="h-4 w-4 mr-3" />
                  Back to Site
                </Link>
              </Button>
              {navigation.map((item) => (
                <Button key={item.name} variant="ghost" asChild className="w-full justify-start">
                  <Link href={item.href}>
                    <item.icon className="h-4 w-4 mr-3" />
                    {item.name}
                  </Link>
                </Button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-balance">{title}</h1>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

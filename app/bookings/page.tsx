"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { BookingCard } from "@/components/user/booking-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Ticket } from "lucide-react"
import type { Booking } from "@/lib/models/Booking"
import type { Movie } from "@/lib/models/Movie"

interface BookingWithMovie extends Booking {
  movie: Movie
}

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [bookings, setBookings] = useState<BookingWithMovie[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
      return
    }

    if (user) {
      fetchBookings()
    }
  }, [user, authLoading, router])

  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/user/bookings")
      const data = await response.json()
      setBookings(data.bookings || [])
    } catch (error) {
      console.error("Failed to fetch bookings:", error)
      toast({
        title: "Error",
        description: "Failed to load bookings",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) return

    setCancelling(bookingId)
    try {
      const response = await fetch(`/api/user/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel booking")
      }

      toast({
        title: "Success",
        description: "Booking cancelled successfully",
      })

      fetchBookings()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel booking",
        variant: "destructive",
      })
    } finally {
      setCancelling(null)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed")
  const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled")
  const upcomingBookings = confirmedBookings.filter((booking) => {
    const showDateTime = new Date(`${booking.showtime.date} ${booking.showtime.time}`)
    return showDateTime > new Date()
  })
  const pastBookings = confirmedBookings.filter((booking) => {
    const showDateTime = new Date(`${booking.showtime.date} ${booking.showtime.time}`)
    return showDateTime <= new Date()
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold text-balance">My Bookings</h1>
            <p className="text-muted-foreground">Manage your movie ticket bookings</p>
          </div>

          {/* Bookings Tabs */}
          <Tabs defaultValue="upcoming" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
              <TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled ({cancelledBookings.length})</TabsTrigger>
              <TabsTrigger value="all">All ({bookings.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="space-y-4">
              {upcomingBookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No upcoming bookings</h3>
                    <p className="text-muted-foreground mb-4">Book your next movie experience!</p>
                    <Button onClick={() => router.push("/")}>Browse Movies</Button>
                  </CardContent>
                </Card>
              ) : (
                upcomingBookings.map((booking) => (
                  <BookingCard
                    key={booking._id?.toString()}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    cancelling={cancelling === booking._id?.toString()}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="past" className="space-y-4">
              {pastBookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No past bookings</h3>
                    <p className="text-muted-foreground">Your booking history will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                pastBookings.map((booking) => <BookingCard key={booking._id?.toString()} booking={booking} />)
              )}
            </TabsContent>

            <TabsContent value="cancelled" className="space-y-4">
              {cancelledBookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <h3 className="text-lg font-semibold mb-2">No cancelled bookings</h3>
                    <p className="text-muted-foreground">Cancelled bookings will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                cancelledBookings.map((booking) => <BookingCard key={booking._id?.toString()} booking={booking} />)
              )}
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              {bookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                    <p className="text-muted-foreground mb-4">Start by booking your first movie!</p>
                    <Button onClick={() => router.push("/")}>Browse Movies</Button>
                  </CardContent>
                </Card>
              ) : (
                bookings.map((booking) => (
                  <BookingCard
                    key={booking._id?.toString()}
                    booking={booking}
                    onCancel={booking.status === "confirmed" ? handleCancelBooking : undefined}
                    cancelling={cancelling === booking._id?.toString()}
                  />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Calendar, Clock, MapPin, Users, Download, X, CheckCircle } from "lucide-react"
import type { Booking } from "@/lib/models/Booking"
import type { Movie } from "@/lib/models/Movie"

interface BookingWithMovie extends Booking {
  movie: Movie
}

export default function BookingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [booking, setBooking] = useState<BookingWithMovie | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
      return
    }

    if (user && params.id) {
      fetchBooking(params.id as string)
    }
  }, [user, authLoading, params.id, router])

  const fetchBooking = async (id: string) => {
    try {
      const response = await fetch(`/api/user/bookings/${id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Booking not found")
      }

      setBooking(data.booking)
    } catch (error) {
      console.error("Failed to fetch booking:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load booking",
        variant: "destructive",
      })
      router.push("/bookings")
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async () => {
    if (!booking || !confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) return

    setCancelling(true)
    try {
      const response = await fetch(`/api/user/bookings/${booking._id}`, {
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

      fetchBooking(booking._id!.toString())
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel booking",
        variant: "destructive",
      })
    } finally {
      setCancelling(false)
    }
  }

  const generateTicketId = (bookingId: string) => {
    return `TKT-${bookingId.slice(-8).toUpperCase()}`
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Booking not found</h1>
          <Button onClick={() => router.push("/bookings")}>Back to Bookings</Button>
        </div>
      </div>
    )
  }

  const showDateTime = new Date(`${booking.showtime.date} ${booking.showtime.time}`)
  const now = new Date()
  const hoursUntilShow = (showDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  const canCancel = booking.status === "confirmed" && hoursUntilShow >= 2

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/bookings")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Bookings
            </Button>
          </div>

          {/* Status Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              {booking.status === "confirmed" ? (
                <CheckCircle className="h-16 w-16 text-green-500" />
              ) : (
                <X className="h-16 w-16 text-red-500" />
              )}
            </div>
            <h1 className="text-3xl font-bold text-balance">
              {booking.status === "confirmed" ? "Booking Confirmed" : "Booking Cancelled"}
            </h1>
            <p className="text-muted-foreground">
              {booking.status === "confirmed" ? "Your movie tickets are ready!" : "This booking has been cancelled"}
            </p>
          </div>

          {/* Ticket */}
          <Card className="border-2 border-dashed border-primary/20">
            <CardHeader className="text-center bg-primary/5">
              <CardTitle className="flex items-center justify-center gap-2">
                <Image
                  src={booking.movie.posterUrl || "/placeholder.svg"}
                  alt={booking.movie.title}
                  width={40}
                  height={60}
                  className="rounded object-cover"
                />
                Movie Ticket
              </CardTitle>
              <p className="text-sm text-muted-foreground">Ticket ID: {generateTicketId(booking._id!.toString())}</p>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Movie Details */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-balance">{booking.movie.title}</h2>
                <div className="flex justify-center flex-wrap gap-2">
                  {booking.movie.genre.map((genre) => (
                    <Badge key={genre} variant="outline">
                      {genre}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Booking Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Date</p>
                      <p className="text-sm text-muted-foreground">{booking.showtime.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Time</p>
                      <p className="text-sm text-muted-foreground">{booking.showtime.time}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Cinema</p>
                      <p className="text-sm text-muted-foreground">Cinema Hall 1</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Seats</p>
                      <div className="flex flex-wrap gap-1">
                        {booking.seats.map((seat) => (
                          <Badge key={`${seat.row}${seat.number}`} variant="secondary" className="text-xs">
                            {seat.row}
                            {seat.number}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Payment Summary */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Tickets ({booking.seats.length})</span>
                  <span>${(booking.totalPrice - 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Booking Fee</span>
                  <span>$2.00</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total {booking.status === "cancelled" ? "Refunded" : "Paid"}</span>
                  <span className="text-primary">${booking.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <Separator />

              {/* Booking Info */}
              <div className="text-center text-sm text-muted-foreground space-y-1">
                <p>Booking Date: {new Date(booking.bookingDate).toLocaleDateString()}</p>
                <p>
                  Status:{" "}
                  <span className={`font-medium ${booking.status === "confirmed" ? "text-green-600" : "text-red-600"}`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            {booking.status === "confirmed" && (
              <>
                <Button variant="outline" className="flex-1 bg-transparent">
                  <Download className="h-4 w-4 mr-2" />
                  Download Ticket
                </Button>
                {canCancel && (
                  <Button
                    variant="outline"
                    onClick={handleCancelBooking}
                    disabled={cancelling}
                    className="flex-1 text-destructive hover:text-destructive bg-transparent"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {cancelling ? "Cancelling..." : "Cancel Booking"}
                  </Button>
                )}
                {!canCancel && booking.status === "confirmed" && (
                  <Button variant="outline" disabled className="flex-1 text-muted-foreground bg-transparent">
                    <X className="h-4 w-4 mr-2" />
                    Too Late to Cancel
                  </Button>
                )}
              </>
            )}
            <Button onClick={() => router.push("/")} className="flex-1">
              Book Another Movie
            </Button>
          </div>

          {/* Important Notes */}
          {booking.status === "confirmed" && (
            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-3">Important Notes:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Please arrive at least 15 minutes before showtime</li>
                  <li>• Bring a valid ID for verification</li>
                  <li>• Outside food and beverages are not allowed</li>
                  <li>• Bookings can be cancelled up to 2 hours before showtime</li>
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, Download, Calendar, Clock, MapPin, Users, Ticket } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import type { Booking } from "@/lib/models/Booking"
import type { Movie } from "@/lib/models/Movie"

interface BookingWithMovie extends Booking {
  movie: Movie
}

export default function BookingConfirmationPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [booking, setBooking] = useState<BookingWithMovie | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    if (params.bookingId) {
      fetchBooking(params.bookingId as string)
    }
  }, [params.bookingId, user, router])

  const fetchBooking = async (id: string) => {
    try {
      const response = await fetch(`/api/bookings/${id}`)
      const data = await response.json()
      setBooking(data.booking)
    } catch (error) {
      console.error("Failed to fetch booking:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateTicketId = (bookingId: string) => {
    return `TKT-${bookingId.slice(-8).toUpperCase()}`
  }

  if (loading) {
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
          <Button onClick={() => router.push("/")}>Back to Movies</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Success Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-3xl font-bold text-balance">Booking Confirmed!</h1>
            <p className="text-muted-foreground">
              Your movie tickets have been successfully booked. Show this confirmation at the cinema.
            </p>
          </div>

          {/* Ticket */}
          <Card className="border-2 border-dashed border-primary/20">
            <CardHeader className="text-center bg-primary/5">
              <CardTitle className="flex items-center justify-center gap-2">
                <Ticket className="h-5 w-5" />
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
                  <span>Total Paid</span>
                  <span className="text-primary">${booking.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <Separator />

              {/* Booking Info */}
              <div className="text-center text-sm text-muted-foreground space-y-1">
                <p>Booking Date: {new Date(booking.bookingDate).toLocaleDateString()}</p>
                <p>
                  Status: <span className="text-green-600 font-medium">Confirmed</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="flex-1 bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Download Ticket
            </Button>
            <Button onClick={() => router.push("/bookings")} className="flex-1">
              View All Bookings
            </Button>
          </div>

          {/* Important Notes */}
          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-3">Important Notes:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Please arrive at least 15 minutes before showtime</li>
                <li>• Bring a valid ID for verification</li>
                <li>• Outside food and beverages are not allowed</li>
                <li>• Tickets are non-refundable and non-transferable</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

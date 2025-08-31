"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, Users, Eye, X } from "lucide-react"
import type { Booking } from "@/lib/models/Booking"
import type { Movie } from "@/lib/models/Movie"

interface BookingWithMovie extends Booking {
  movie: Movie
}

interface BookingCardProps {
  booking: BookingWithMovie
  onCancel?: (bookingId: string) => void
  cancelling?: boolean
}

export function BookingCard({ booking, onCancel, cancelling }: BookingCardProps) {
  const canCancel = booking.status === "confirmed" && onCancel
  const showDateTime = new Date(`${booking.showtime.date} ${booking.showtime.time}`)
  const now = new Date()
  const hoursUntilShow = (showDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  const canCancelTime = hoursUntilShow >= 2

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Movie Poster */}
          <div className="relative w-full md:w-32 h-48 md:h-auto flex-shrink-0">
            <Image
              src={booking.movie.posterUrl || "/placeholder.svg"}
              alt={booking.movie.title}
              fill
              className="object-cover"
            />
          </div>

          {/* Booking Details */}
          <div className="flex-1 p-4 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg line-clamp-1 text-balance">{booking.movie.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Booking ID: {booking._id?.toString().slice(-8).toUpperCase()}
                </p>
              </div>
              <Badge variant={booking.status === "confirmed" ? "default" : "secondary"}>{booking.status}</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{booking.showtime.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{booking.showtime.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>Cinema Hall 1</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{booking.seats.length} seats</span>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Seats:</p>
              <div className="flex flex-wrap gap-1">
                {booking.seats.map((seat, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {seat.row}
                    {seat.number}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t">
              <div>
                <span className="text-lg font-bold text-primary">${booking.totalPrice.toFixed(2)}</span>
                <p className="text-xs text-muted-foreground">
                  Booked on {new Date(booking.bookingDate).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/bookings/${booking._id}`}>
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Link>
                </Button>
                {canCancel && canCancelTime && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCancel(booking._id!.toString())}
                    disabled={cancelling}
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="h-4 w-4 mr-1" />
                    {cancelling ? "Cancelling..." : "Cancel"}
                  </Button>
                )}
                {canCancel && !canCancelTime && (
                  <Button variant="outline" size="sm" disabled className="text-muted-foreground bg-transparent">
                    <X className="h-4 w-4 mr-1" />
                    Too Late
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, MapPin, Users } from "lucide-react"
import type { Movie } from "@/lib/models/Movie"
import type { BookedSeat } from "@/lib/models/Booking"

interface BookingSummaryProps {
  movie: Movie
  showtime: { date: string; time: string }
  seats: BookedSeat[]
  ticketPrice: number
}

export function BookingSummary({ movie, showtime, seats, ticketPrice }: BookingSummaryProps) {
  const totalPrice = seats.length * ticketPrice

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Movie Info */}
        <div className="flex gap-4">
          <div className="relative w-16 h-24 rounded overflow-hidden flex-shrink-0">
            <Image src={movie.posterUrl || "/placeholder.svg"} alt={movie.title} fill className="object-cover" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold line-clamp-2 text-balance">{movie.title}</h3>
            <div className="flex flex-wrap gap-1">
              {movie.genre.slice(0, 2).map((genre) => (
                <Badge key={genre} variant="outline" className="text-xs">
                  {genre}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {movie.duration} min • {movie.rating}
            </p>
          </div>
        </div>

        <Separator />

        {/* Showtime Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{showtime.date}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{showtime.time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>Cinema Hall 1</span>
          </div>
        </div>

        <Separator />

        {/* Seats */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>Seats ({seats.length})</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {seats.map((seat) => (
              <Badge key={`${seat.row}${seat.number}`} variant="secondary">
                {seat.row}
                {seat.number}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Pricing */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>
              Tickets ({seats.length} × ${ticketPrice})
            </span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Booking Fee</span>
            <span>$2.00</span>
          </div>
          <Separator />
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span className="text-primary">${(totalPrice + 2).toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

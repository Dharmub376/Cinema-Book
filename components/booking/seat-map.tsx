"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BookedSeat } from "@/lib/models/Booking"

interface SeatMapProps {
  totalSeats: number
  availableSeats: number
  onSeatsChange: (seats: BookedSeat[]) => void
  ticketPrice: number
}

// Generate seat layout (10 seats per row, 10 rows)
const SEATS_PER_ROW = 10
const TOTAL_ROWS = 10
const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]

export function SeatMap({ totalSeats, availableSeats, onSeatsChange, ticketPrice }: SeatMapProps) {
  const [selectedSeats, setSelectedSeats] = useState<BookedSeat[]>([])
  const [bookedSeats] = useState<BookedSeat[]>([
    // Mock some pre-booked seats
    { row: "A", number: 5 },
    { row: "A", number: 6 },
    { row: "B", number: 3 },
    { row: "C", number: 7 },
    { row: "C", number: 8 },
    { row: "D", number: 1 },
    { row: "F", number: 9 },
    { row: "G", number: 4 },
    { row: "G", number: 5 },
    { row: "H", number: 2 },
  ])

  const isSeatBooked = (row: string, number: number) => {
    return bookedSeats.some((seat) => seat.row === row && seat.number === number)
  }

  const isSeatSelected = (row: string, number: number) => {
    return selectedSeats.some((seat) => seat.row === row && seat.number === number)
  }

  const toggleSeat = (row: string, number: number) => {
    if (isSeatBooked(row, number)) return

    const newSelectedSeats = isSeatSelected(row, number)
      ? selectedSeats.filter((seat) => !(seat.row === row && seat.number === number))
      : [...selectedSeats, { row, number }]

    setSelectedSeats(newSelectedSeats)
    onSeatsChange(newSelectedSeats)
  }

  const getSeatStatus = (row: string, number: number) => {
    if (isSeatBooked(row, number)) return "booked"
    if (isSeatSelected(row, number)) return "selected"
    return "available"
  }

  return (
    <div className="space-y-6">
      {/* Screen */}
      <div className="text-center">
        <div className="bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 rounded-lg py-3 mb-8">
          <p className="text-sm font-medium text-primary">SCREEN</p>
        </div>
      </div>

      {/* Seat Map */}
      <div className="space-y-2">
        {ROWS.map((row) => (
          <div key={row} className="flex items-center justify-center gap-2">
            <div className="w-8 text-center font-medium text-muted-foreground">{row}</div>
            <div className="flex gap-1">
              {Array.from({ length: SEATS_PER_ROW }, (_, i) => i + 1).map((number) => {
                const status = getSeatStatus(row, number)
                return (
                  <Button
                    key={number}
                    variant="outline"
                    size="sm"
                    className={cn(
                      "w-8 h-8 p-0 text-xs transition-all",
                      status === "available" && "hover:bg-primary/10 hover:border-primary",
                      status === "selected" && "bg-primary text-primary-foreground border-primary",
                      status === "booked" && "bg-muted text-muted-foreground cursor-not-allowed opacity-50",
                    )}
                    onClick={() => toggleSeat(row, number)}
                    disabled={status === "booked"}
                  >
                    {number}
                  </Button>
                )
              })}
            </div>
            <div className="w-8 text-center font-medium text-muted-foreground">{row}</div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border border-border rounded bg-background" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-primary rounded" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-muted rounded" />
          <span>Booked</span>
        </div>
      </div>

      {/* Selection Summary */}
      {selectedSeats.length > 0 && (
        <div className="bg-card border rounded-lg p-4">
          <h3 className="font-semibold mb-3">Selected Seats</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedSeats.map((seat) => (
              <Badge key={`${seat.row}${seat.number}`} variant="secondary">
                {seat.row}
                {seat.number}
              </Badge>
            ))}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">
              {selectedSeats.length} seat{selectedSeats.length !== 1 ? "s" : ""} × ${ticketPrice}
            </span>
            <span className="text-xl font-bold text-primary">${(selectedSeats.length * ticketPrice).toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  )
}

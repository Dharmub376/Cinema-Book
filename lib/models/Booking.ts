import type { ObjectId } from "mongodb"

export interface BookedSeat {
  row: string
  number: number
}

export interface Booking {
  _id?: ObjectId
  userId: ObjectId
  movieId: ObjectId
  showtime: {
    date: string
    time: string
  }
  seats: BookedSeat[]
  totalPrice: number
  bookingDate: Date
  status: "confirmed" | "cancelled"
}

export interface BookingInput {
  userId: string
  movieId: string
  showtime: {
    date: string
    time: string
  }
  seats: BookedSeat[]
  totalPrice: number
}

import type { ObjectId } from "mongodb"

export interface Showtime {
  time: string
  date: string
  availableSeats: number
  totalSeats: number
  price: number
}

export interface Movie {
  _id?: ObjectId
  title: string
  posterUrl: string
  genre: string[]
  description: string
  duration: number // in minutes
  rating: string
  showtimes: Showtime[]
  createdAt: Date
  updatedAt: Date
}

export interface MovieInput {
  title: string
  posterUrl: string
  genre: string[]
  description: string
  duration: number
  rating: string
  showtimes: Showtime[]
}

import { NextRequest, NextResponse } from "next/server"
import { clientPromise } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { movieId, userId, showtime, seats } = body

    if (!movieId || !userId || !showtime || !seats) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const db = (await clientPromise).db("movie_booking")
    const bookingsCollection = db.collection("bookings")

    const newBooking = {
      movieId: new ObjectId(movieId),
      userId: new ObjectId(userId),
      showtime,
      seats,
      status: "confirmed",
      createdAt: new Date(),
    }

    const result = await bookingsCollection.insertOne(newBooking)

    return NextResponse.json({ bookingId: result.insertedId })
  } catch (error) {
    console.error("Booking error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

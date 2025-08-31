import { type NextRequest, NextResponse } from "next/server"
import { withAuth } from "@/lib/middleware"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export const GET = withAuth(async (request: NextRequest, user, { params }: { params: { id: string } }) => {
  try {
    const db = await getDatabase()

    // Get specific booking with movie details
    const booking = await db
      .collection("bookings")
      .aggregate([
        {
          $match: {
            _id: new ObjectId(params.id),
            userId: new ObjectId(user.userId),
          },
        },
        {
          $lookup: {
            from: "movies",
            localField: "movieId",
            foreignField: "_id",
            as: "movie",
          },
        },
        {
          $unwind: "$movie",
        },
      ])
      .toArray()

    if (booking.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    return NextResponse.json({ booking: booking[0] })
  } catch (error) {
    console.error("Get booking error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const PATCH = withAuth(async (request: NextRequest, user, { params }: { params: { id: string } }) => {
  try {
    const body = await request.json()
    const { status } = body

    if (status !== "cancelled") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const db = await getDatabase()

    // Check if booking exists and belongs to user
    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(user.userId),
    })

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    if (booking.status === "cancelled") {
      return NextResponse.json({ error: "Booking already cancelled" }, { status: 400 })
    }

    // Check if booking can be cancelled (e.g., not too close to showtime)
    const showDateTime = new Date(`${booking.showtime.date} ${booking.showtime.time}`)
    const now = new Date()
    const hoursUntilShow = (showDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)

    if (hoursUntilShow < 2) {
      return NextResponse.json({ error: "Cannot cancel booking less than 2 hours before showtime" }, { status: 400 })
    }

    // Update booking status
    const result = await db
      .collection("bookings")
      .updateOne({ _id: new ObjectId(params.id) }, { $set: { status: "cancelled" } })

    if (result.modifiedCount === 0) {
      return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 })
    }

    return NextResponse.json({ message: "Booking cancelled successfully" })
  } catch (error) {
    console.error("Cancel booking error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

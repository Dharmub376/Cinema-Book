import { type NextRequest, NextResponse } from "next/server"
import { withAuth } from "@/lib/middleware"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export const GET = withAuth(async (request: NextRequest, user, { params }: { params: { id: string } }) => {
  try {
    const db = await getDatabase()

    // Get booking with movie details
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

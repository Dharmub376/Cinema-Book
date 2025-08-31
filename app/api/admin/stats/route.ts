import { type NextRequest, NextResponse } from "next/server"
import { withAdminAuth } from "@/lib/middleware"
import { getDatabase } from "@/lib/mongodb"

export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    const db = await getDatabase()

    // Get basic counts
    const [totalMovies, totalBookings, totalUsers] = await Promise.all([
      db.collection("movies").countDocuments(),
      db.collection("bookings").countDocuments({ status: "confirmed" }),
      db.collection("users").countDocuments({ role: "user" }),
    ])

    // Get revenue
    const revenueResult = await db
      .collection("bookings")
      .aggregate([{ $match: { status: "confirmed" } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }])
      .toArray()

    const totalRevenue = revenueResult[0]?.total || 0

    // Get bookings by movie
    const bookingsByMovie = await db
      .collection("bookings")
      .aggregate([
        { $match: { status: "confirmed" } },
        {
          $lookup: {
            from: "movies",
            localField: "movieId",
            foreignField: "_id",
            as: "movie",
          },
        },
        { $unwind: "$movie" },
        {
          $group: {
            _id: "$movie.title",
            bookings: { $sum: 1 },
            revenue: { $sum: "$totalPrice" },
          },
        },
        { $sort: { bookings: -1 } },
        { $limit: 10 },
      ])
      .toArray()

    // Get daily bookings for the last 7 days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const dailyBookings = await db
      .collection("bookings")
      .aggregate([
        {
          $match: {
            status: "confirmed",
            bookingDate: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" },
            },
            bookings: { $sum: 1 },
            revenue: { $sum: "$totalPrice" },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray()

    return NextResponse.json({
      stats: {
        totalMovies,
        totalBookings,
        totalUsers,
        totalRevenue,
      },
      charts: {
        bookingsByMovie,
        dailyBookings,
      },
    })
  } catch (error) {
    console.error("Get stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

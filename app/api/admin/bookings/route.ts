import { type NextRequest, NextResponse } from "next/server"
import { withAdminAuth } from "@/lib/middleware"
import { getAllBookings } from "@/lib/database"

export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    const bookings = await getAllBookings()
    return NextResponse.json({ bookings })
  } catch (error) {
    console.error("Get bookings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

import { NextResponse } from "next/server";
import { getBookingsByUser, getMovieById } from "@/lib/database";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("user-id"); // or get from auth
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const bookings = await getBookingsByUser(userId);

    // Include movie details
    const bookingsWithMovies = await Promise.all(
      bookings.map(async (b) => {
        const movie = await getMovieById(b.movieId);
        return { ...b, movie };
      }),
    );

    return NextResponse.json({ bookings: bookingsWithMovies });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

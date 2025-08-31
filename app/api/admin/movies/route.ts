import { type NextRequest, NextResponse } from "next/server"
import { withAdminAuth } from "@/lib/middleware"
import { createMovie, getAllMovies } from "@/lib/database"
import type { MovieInput } from "@/lib/models/Movie"

export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    const movies = await getAllMovies()
    return NextResponse.json({ movies })
  } catch (error) {
    console.error("Get movies error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const movieData: MovieInput = body

    // Validate required fields
    if (!movieData.title || !movieData.genre || !movieData.description || !movieData.duration || !movieData.rating) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const movie = await createMovie(movieData)
    return NextResponse.json({ message: "Movie created successfully", movie })
  } catch (error) {
    console.error("Create movie error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

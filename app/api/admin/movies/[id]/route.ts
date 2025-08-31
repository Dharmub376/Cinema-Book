import { type NextRequest, NextResponse } from "next/server"
import { withAdminAuth } from "@/lib/middleware"
import { getMovieById, updateMovie, deleteMovie } from "@/lib/database"
import type { MovieInput } from "@/lib/models/Movie"

// Utility to get movie ID from URL
function getMovieIdFromRequest(request: NextRequest) {
  const url = new URL(request.url)
  const segments = url.pathname.split("/") // ["", "api", "admin", "movies", "{id}"]
  return segments[segments.length - 1]
}

// GET movie by ID
export const GET = withAdminAuth(async (request: NextRequest, user) => {
  try {
    const movieId = getMovieIdFromRequest(request)
    if (!movieId) return NextResponse.json({ error: "Movie ID missing" }, { status: 400 })

    const movie = await getMovieById(movieId)
    if (!movie) return NextResponse.json({ error: "Movie not found" }, { status: 404 })

    return NextResponse.json({ movie })
  } catch (error) {
    console.error("Get movie error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

// UPDATE movie
export const PUT = withAdminAuth(async (request: NextRequest, user) => {
  try {
    const movieId = getMovieIdFromRequest(request)
    if (!movieId) return NextResponse.json({ error: "Movie ID missing" }, { status: 400 })

    const body = await request.json()
    const movieData: Partial<MovieInput> = body

    const success = await updateMovie(movieId, movieData)
    if (!success) return NextResponse.json({ error: "Movie not found or update failed" }, { status: 404 })

    return NextResponse.json({ message: "Movie updated successfully" })
  } catch (error) {
    console.error("Update movie error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

// DELETE movie
export const DELETE = withAdminAuth(async (request: NextRequest, user) => {
  try {
    const movieId = getMovieIdFromRequest(request)
    if (!movieId) return NextResponse.json({ error: "Movie ID missing" }, { status: 400 })

    const success = await deleteMovie(movieId)
    if (!success) return NextResponse.json({ error: "Movie not found or delete failed" }, { status: 404 })

    return NextResponse.json({ message: "Movie deleted successfully" })
  } catch (error) {
    console.error("Delete movie error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})

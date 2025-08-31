import { NextRequest, NextResponse } from "next/server";
import { getAllMovies, addMovie } from "@/lib/database";

export async function GET() {
  try {
    const movies = await getAllMovies();
    return NextResponse.json({ movies });
  } catch (error) {
    return NextResponse.json({ error: "Failed to get movies" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const movie = await request.json();
    const newMovie = await addMovie(movie);
    return NextResponse.json({ movie: newMovie });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add movie" }, { status: 500 });
  }
}

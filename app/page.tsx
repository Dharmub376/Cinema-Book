"use client"

import { useState, useEffect } from "react"
import { MovieGrid } from "@/components/movies/movie-grid"
import { MovieFilters } from "@/components/movies/movie-filters"
import type { Movie } from "@/lib/models/Movie"

export default function HomePage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGenre, setSelectedGenre] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchMovies()
  }, [selectedGenre, searchTerm])

  const fetchMovies = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedGenre !== "all") params.append("genre", selectedGenre)
      if (searchTerm) params.append("search", searchTerm)

      const response = await fetch(`/api/movies?${params}`)
      const data = await response.json()
      setMovies(data.movies || [])
    } catch (error) {
      console.error("Failed to fetch movies:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (search: string) => {
    setSearchTerm(search)
  }

  const handleGenreFilter = (genre: string) => {
    setSelectedGenre(genre)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/10 via-primary/5 to-background py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-balance leading-tight">
              Book Your Next
              <span className="text-primary block sm:inline"> Movie Experience</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto text-pretty leading-relaxed">
              Discover the latest movies and book your tickets with ease. Enjoy the ultimate cinema experience with
              premium seating and immersive sound.
            </p>
          </div>
        </div>
      </section>

      {/* Movies Section */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="sticky top-24">
                <MovieFilters
                  onSearch={handleSearch}
                  onGenreFilter={handleGenreFilter}
                  selectedGenre={selectedGenre}
                  searchTerm={searchTerm}
                />
              </div>
            </aside>

            {/* Movies Grid */}
            <main className="flex-1">
              <div className="mb-6">
                <h2 className="text-2xl lg:text-3xl font-bold mb-2">
                  {selectedGenre === "all"
                    ? "All Movies"
                    : `${selectedGenre.charAt(0).toUpperCase() + selectedGenre.slice(1)} Movies`}
                </h2>
                <p className="text-muted-foreground">
                  {loading ? "Loading..." : `${movies.length} movie${movies.length !== 1 ? "s" : ""} available`}
                </p>
              </div>
              <MovieGrid movies={movies} loading={loading} />
            </main>
          </div>
        </div>
      </section>
    </div>
  )
}

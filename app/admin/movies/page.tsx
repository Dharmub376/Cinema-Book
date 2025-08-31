"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { MovieForm } from "@/components/admin/movie-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Plus, Edit, Trash2 } from "lucide-react"
import type { Movie } from "@/lib/models/Movie"
import type { MovieInput } from "@/lib/models/Movie"

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchMovies()
  }, [])

  const fetchMovies = async () => {
    try {
      const response = await fetch("/api/admin/movies")
      const data = await response.json()
      setMovies(data.movies || [])
    } catch (error) {
      console.error("Failed to fetch movies:", error)
      toast({
        title: "Error",
        description: "Failed to load movies",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateMovie = async (movieData: MovieInput) => {
    setFormLoading(true)
    try {
      const response = await fetch("/api/admin/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create movie")
      }

      toast({
        title: "Success",
        description: "Movie created successfully",
      })

      setShowForm(false)
      fetchMovies()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create movie",
        variant: "destructive",
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleUpdateMovie = async (movieData: MovieInput) => {
    if (!editingMovie) return

    setFormLoading(true)
    try {
      const response = await fetch(`/api/admin/movies/${editingMovie._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to update movie")
      }

      toast({
        title: "Success",
        description: "Movie updated successfully",
      })

      setEditingMovie(null)
      fetchMovies()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update movie",
        variant: "destructive",
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteMovie = async (movieId: string) => {
    if (!confirm("Are you sure you want to delete this movie?")) return

    try {
      const response = await fetch(`/api/admin/movies/${movieId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete movie")
      }

      toast({
        title: "Success",
        description: "Movie deleted successfully",
      })

      fetchMovies()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete movie",
        variant: "destructive",
      })
    }
  }

  if (showForm || editingMovie) {
    return (
      <AdminLayout title={editingMovie ? "Edit Movie" : "Add Movie"}>
        <MovieForm
          movie={editingMovie || undefined}
          onSubmit={editingMovie ? handleUpdateMovie : handleCreateMovie}
          onCancel={() => {
            setShowForm(false)
            setEditingMovie(null)
          }}
          loading={formLoading}
        />
      </AdminLayout>
    )
  }

  return (
    <AdminLayout title="Movies Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <p className="text-muted-foreground">Manage your movie catalog</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Movie
          </Button>
        </div>

        {/* Movies Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {movies.map((movie) => (
              <Card key={movie._id?.toString()} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg line-clamp-1 text-balance">{movie.title}</h3>
                    <div className="flex flex-wrap gap-1">
                      {movie.genre.slice(0, 3).map((genre) => (
                        <Badge key={genre} variant="secondary" className="text-xs">
                          {genre}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 text-pretty">{movie.description}</p>
                    <div className="text-sm text-muted-foreground">
                      {movie.duration} min • {movie.rating} • {movie.showtimes.length} showtimes
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setEditingMovie(movie)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteMovie(movie._id!.toString())}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-semibold mb-2">No movies found</h3>
            <p className="text-muted-foreground mb-4">Start by adding your first movie to the catalog</p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Movie
            </Button>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

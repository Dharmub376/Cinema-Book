"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Clock, Star, Calendar, ArrowLeft } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import type { Movie } from "@/lib/models/Movie"

export default function MovieDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedShowtime, setSelectedShowtime] = useState<string>("")

  useEffect(() => {
    if (params.id) {
      fetchMovie(params.id as string)
    }
  }, [params.id])

  const fetchMovie = async (id: string) => {
    try {
      const response = await fetch(`/api/movies/${id}`)
      const data = await response.json()
      setMovie(data.movie)
    } catch (error) {
      console.error("Failed to fetch movie:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = () => {
    if (!user) {
      router.push("/login")
      return
    }

    if (!selectedShowtime) {
      alert("Please select a showtime")
      return
    }

    router.push(`/booking/${movie?._id}?showtime=${selectedShowtime}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Movie not found</h1>
          <Button onClick={() => router.push("/")}>Back to Movies</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Movie Details */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Movie Poster */}
          <div className="lg:col-span-1">
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-2xl">
              <Image src={movie.posterUrl || "/placeholder.svg"} alt={movie.title} fill className="object-cover" />
            </div>
          </div>

          {/* Movie Information */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-4 text-balance">{movie.title}</h1>
              <div className="flex flex-wrap gap-2 mb-4">
                {movie.genre.map((genre) => (
                  <Badge key={genre} variant="secondary">
                    {genre}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-6 text-muted-foreground mb-6">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <span>{movie.duration} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span>{movie.rating}</span>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-xl font-semibold mb-3">Synopsis</h2>
              <p className="text-muted-foreground leading-relaxed text-pretty">{movie.description}</p>
            </div>

            <Separator />

            {/* Showtimes */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Showtimes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {movie.showtimes.map((showtime, index) => (
                  <Card
                    key={index}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedShowtime === `${showtime.date}-${showtime.time}` ? "ring-2 ring-primary bg-primary/5" : ""
                    }`}
                    onClick={() => setSelectedShowtime(`${showtime.date}-${showtime.time}`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Calendar className="h-4 w-4" />
                            <span className="font-medium">{showtime.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{showtime.time}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-primary">${showtime.price}</div>
                          <div className="text-sm text-muted-foreground">
                            {showtime.availableSeats}/{showtime.totalSeats} seats
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Booking Button */}
            <div className="pt-6">
              <Button size="lg" className="w-full md:w-auto px-8" onClick={handleBooking} disabled={!selectedShowtime}>
                {!user ? "Sign In to Book" : "Book Tickets"}
              </Button>
              {!selectedShowtime && (
                <p className="text-sm text-muted-foreground mt-2">Please select a showtime to continue</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

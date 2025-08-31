"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import type { Movie } from "@/lib/models/Movie"
import type { MovieInput } from "@/lib/models/Movie"

interface MovieFormProps {
  movie?: Movie
  onSubmit: (data: MovieInput) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export function MovieForm({ movie, onSubmit, onCancel, loading }: MovieFormProps) {
  const [formData, setFormData] = useState<MovieInput>({
    title: movie?.title || "",
    posterUrl: movie?.posterUrl || "",
    genre: movie?.genre || [],
    description: movie?.description || "",
    duration: movie?.duration || 0,
    rating: movie?.rating || "",
    showtimes: movie?.showtimes || [],
  })

  const [newGenre, setNewGenre] = useState("")
  const [newShowtime, setNewShowtime] = useState({
    time: "",
    date: "",
    availableSeats: 100,
    totalSeats: 100,
    price: 0,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  const addGenre = () => {
    if (newGenre.trim() && !formData.genre.includes(newGenre.trim())) {
      setFormData({
        ...formData,
        genre: [...formData.genre, newGenre.trim()],
      })
      setNewGenre("")
    }
  }

  const removeGenre = (genreToRemove: string) => {
    setFormData({
      ...formData,
      genre: formData.genre.filter((g) => g !== genreToRemove),
    })
  }

  const addShowtime = () => {
    if (newShowtime.time && newShowtime.date && newShowtime.price > 0) {
      setFormData({
        ...formData,
        showtimes: [...formData.showtimes, newShowtime],
      })
      setNewShowtime({
        time: "",
        date: "",
        availableSeats: 100,
        totalSeats: 100,
        price: 0,
      })
    }
  }

  const removeShowtime = (index: number) => {
    setFormData({
      ...formData,
      showtimes: formData.showtimes.filter((_, i) => i !== index),
    })
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{movie ? "Edit Movie" : "Add New Movie"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating">Rating</Label>
              <Input
                id="rating"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                placeholder="e.g., PG-13"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="posterUrl">Poster URL</Label>
            <Input
              id="posterUrl"
              value={formData.posterUrl}
              onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
              placeholder="https://example.com/poster.jpg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: Number.parseInt(e.target.value) || 0 })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          {/* Genres */}
          <div className="space-y-2">
            <Label>Genres</Label>
            <div className="flex gap-2">
              <Input
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                placeholder="Add genre"
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addGenre())}
              />
              <Button type="button" onClick={addGenre} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.genre.map((genre) => (
                <Badge key={genre} variant="secondary" className="flex items-center gap-1">
                  {genre}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => removeGenre(genre)} />
                </Badge>
              ))}
            </div>
          </div>

          {/* Showtimes */}
          <div className="space-y-4">
            <Label>Showtimes</Label>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <Input
                type="date"
                value={newShowtime.date}
                onChange={(e) => setNewShowtime({ ...newShowtime, date: e.target.value })}
                placeholder="Date"
              />
              <Input
                type="time"
                value={newShowtime.time}
                onChange={(e) => setNewShowtime({ ...newShowtime, time: e.target.value })}
                placeholder="Time"
              />
              <Input
                type="number"
                value={newShowtime.price}
                onChange={(e) => setNewShowtime({ ...newShowtime, price: Number.parseFloat(e.target.value) || 0 })}
                placeholder="Price"
                step="0.01"
              />
              <Button type="button" onClick={addShowtime} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {formData.showtimes.map((showtime, index) => (
                <div key={index} className="flex items-center justify-between bg-muted p-3 rounded">
                  <span>
                    {showtime.date} at {showtime.time} - ${showtime.price}
                  </span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeShowtime(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : movie ? "Update Movie" : "Create Movie"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

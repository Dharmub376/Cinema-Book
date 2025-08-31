"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import type { Movie } from "@/lib/models/Movie";

interface BookingPageProps {
  params: {
    movieId: string;
  };
}

export default function BookingPage({ params }: BookingPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedShowtime, setSelectedShowtime] = useState<string | null>(null);
  const [seats, setSeats] = useState<number>(1);

  const movieId = params.movieId;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    fetchMovie();
  }, [user, authLoading]);

  const fetchMovie = async () => {
    try {
      const res = await fetch(`/api/movies/${movieId}`);
      const data = await res.json();
      if (res.ok) setMovie(data.movie);
      else toast({ title: "Error", description: data.error, variant: "destructive" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to fetch movie", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!user || !selectedShowtime) {
      toast({
        title: "Error",
        description: "Please select a showtime before booking.",
        variant: "destructive",
      });
      return;
    }

    setBooking(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId,
          userId: user.id, // assuming your auth hook returns `id`
          showtime: selectedShowtime,
          seats,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      toast({ title: "Success", description: "Movie booked successfully" });
      router.push("/bookings");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Booking failed",
        variant: "destructive",
      });
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Movie not found</p>
      </div>
    );
  }

  const showtimes = [
    "2025-08-31T10:45:00",
    "2025-08-31T13:00:00",
    "2025-08-31T15:30:00",
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Card className="max-w-xl w-full p-4">
        <CardContent className="space-y-4">
          <h1 className="text-2xl font-bold">{movie.title}</h1>
          <p>{movie.description}</p>
          <p className="font-semibold">Genre: {movie.genre.join(", ")}</p>

          <div>
            <h2 className="text-lg font-semibold mb-2">Select Showtime:</h2>
            <div className="flex gap-2 flex-wrap">
              {showtimes.map((time) => (
                <Button
                  key={time}
                  variant={selectedShowtime === time ? "default" : "outline"}
                  onClick={() => setSelectedShowtime(time)}
                >
                  {new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Number of Seats:</h2>
            <input
              type="number"
              min={1}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              className="border rounded px-2 py-1 w-20"
            />
          </div>

          <Button onClick={handleBooking} disabled={booking}>
            {booking ? "Booking..." : "Book Movie"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

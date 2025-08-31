import { ObjectId } from "mongodb";
import { getDatabase } from "./mongodb";
import type { User } from "./models/User";
import type { Movie } from "./models/Movie";
import type { Booking } from "./models/Booking";

// Users
export async function findUserByEmail(email: string): Promise<User | null> {
  const db = await getDatabase();
  return await db.collection<User>("users").findOne({ email });
}

export async function findUserById(id: string): Promise<User | null> {
  const db = await getDatabase();

  // ✅ Check if id is valid before creating ObjectId
  if (!id || !ObjectId.isValid(id)) {
    console.error("Invalid user ID:", id);
    return null;
  }

  return await db.collection<User>("users").findOne({ _id: new ObjectId(id) });
}

// Movies
export async function getAllMovies(): Promise<Movie[]> {
  const db = await getDatabase();
  return db.collection<Movie>("movies").find({}).toArray();
}

export async function getMovieById(id: string): Promise<Movie | null> {
  const db = await getDatabase();
  if (!id || !ObjectId.isValid(id)) return null; // ✅ validate ID
  return db.collection<Movie>("movies").findOne({ _id: new ObjectId(id) });
}

export async function addMovie(movie: Movie): Promise<Movie> {
  const db = await getDatabase();
  const result = await db.collection<Movie>("movies").insertOne(movie);
  return { ...movie, _id: result.insertedId };
}

// Bookings
export async function addBooking(booking: Booking): Promise<Booking> {
  const db = await getDatabase();
  const result = await db.collection<Booking>("bookings").insertOne(booking);
  return { ...booking, _id: result.insertedId };
}

export async function getBookingsByUser(userId: string): Promise<Booking[]> {
  const db = await getDatabase();
  return db.collection<Booking>("bookings").find({ userId }).toArray();
}

export async function updateBookingStatus(bookingId: string, status: string) {
  const db = await getDatabase();
  if (!bookingId || !ObjectId.isValid(bookingId)) {
    console.error("Invalid booking ID:", bookingId);
    return null;
  }
  return db
    .collection("bookings")
    .updateOne({ _id: new ObjectId(bookingId) }, { $set: { status } });
}

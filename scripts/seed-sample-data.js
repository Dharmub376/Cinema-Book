// Sample data seeding script for MongoDB
// Run this to populate the database with initial movie data

const { MongoClient } = require("mongodb")
const bcrypt = require("bcryptjs")

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = "movie_booking"

async function seedDatabase() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    const db = client.db(dbName)

    // Clear existing data
    await db.collection("users").deleteMany({})
    await db.collection("movies").deleteMany({})
    await db.collection("bookings").deleteMany({})

    // Create admin user
    const adminPassword = await bcrypt.hash("admin123", 12)
    await db.collection("users").insertOne({
      name: "Admin User",
      email: "admin@moviebooking.com",
      password: adminPassword,
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Create sample user
    const userPassword = await bcrypt.hash("user123", 12)
    await db.collection("users").insertOne({
      name: "John Doe",
      email: "user@moviebooking.com",
      password: userPassword,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Sample movies data
    const movies = [
      {
        title: "The Dark Knight",
        posterUrl: "/dark-knight-poster.png",
        genre: ["Action", "Crime", "Drama"],
        description:
          "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
        duration: 152,
        rating: "PG-13",
        showtimes: [
          { time: "14:00", date: "2024-01-15", availableSeats: 98, totalSeats: 100, price: 12.99 },
          { time: "17:30", date: "2024-01-15", availableSeats: 95, totalSeats: 100, price: 15.99 },
          { time: "20:00", date: "2024-01-15", availableSeats: 87, totalSeats: 100, price: 15.99 },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Inception",
        posterUrl: "/inception-movie-poster.png",
        genre: ["Action", "Sci-Fi", "Thriller"],
        description:
          "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
        duration: 148,
        rating: "PG-13",
        showtimes: [
          { time: "13:30", date: "2024-01-15", availableSeats: 92, totalSeats: 100, price: 12.99 },
          { time: "16:45", date: "2024-01-15", availableSeats: 88, totalSeats: 100, price: 15.99 },
          { time: "19:30", date: "2024-01-15", availableSeats: 91, totalSeats: 100, price: 15.99 },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Interstellar",
        posterUrl: "/interstellar-movie-poster.png",
        genre: ["Adventure", "Drama", "Sci-Fi"],
        description:
          "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        duration: 169,
        rating: "PG-13",
        showtimes: [
          { time: "15:00", date: "2024-01-15", availableSeats: 96, totalSeats: 100, price: 12.99 },
          { time: "18:15", date: "2024-01-15", availableSeats: 89, totalSeats: 100, price: 15.99 },
          { time: "21:00", date: "2024-01-15", availableSeats: 93, totalSeats: 100, price: 15.99 },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("movies").insertMany(movies)

    console.log("Database seeded successfully!")
    console.log("Admin login: admin@moviebooking.com / admin123")
    console.log("User login: user@moviebooking.com / user123")
  } catch (error) {
    console.error("Error seeding database:", error)
  } finally {
    await client.close()
  }
}

seedDatabase()

import type { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  name: string
  email: string
  password: string
  role: "user" | "admin"
  createdAt: Date
  updatedAt: Date
}

export interface UserInput {
  name: string
  email: string
  password: string
  role?: "user" | "admin"
}

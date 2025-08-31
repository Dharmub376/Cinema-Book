import { type NextRequest, NextResponse } from "next/server"
import { findUserByEmail } from "@/lib/database"
import { comparePasswords, generateToken } from "@/lib/auth"

const { ADMIN_EMAIL, ADMIN_PASS } = process.env

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // --- Admin login check ---
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      const adminUser = {
        _id: "admin-id",
        name: "Admin",
        email: ADMIN_EMAIL,
        role: "admin",
      }

      const token = generateToken(adminUser)

      const response = NextResponse.json({
        message: "Login successful",
        user: adminUser,
        token,
      })

      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })

      return response
    }

    // --- Normal user login from MongoDB ---
    const user = await findUserByEmail(email)
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const isValidPassword = await comparePasswords(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = generateToken(user)

    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    })

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

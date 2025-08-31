import { type NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware";
import { findUserById } from "@/lib/database";

export const GET = withAuth(async (request: NextRequest, tokenUser) => {
  try {
    // ✅ Ensure tokenUser.userId exists
    if (!tokenUser?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await findUserById(tokenUser.userId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});

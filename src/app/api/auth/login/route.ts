import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { setSessionCookie, signSessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    let user = await db.user.findUnique({
      where: { email },
    });

    // If super admin does not exist in DB yet, attempt auto-creation
    if (!user && email === "admin@epaper.com") {
      const passwordHash = await bcrypt.hash("admin123", 10);
      user = await db.user.create({
        data: {
          email: "admin@epaper.com",
          name: "Super Admin",
          passwordHash,
          role: "ADMIN",
        },
      });
    }

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = await signSessionToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Login API Error:", error);
    const msg = error?.message || "";
    if (msg.includes("doesn't exist") || msg.includes("Table")) {
      return NextResponse.json(
        { error: "Database tables not created yet. Please visit /api/admin/setup-db or run npx prisma db push." },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: error?.message || "Internal server error connecting to database" },
      { status: 500 }
    );
  }
}

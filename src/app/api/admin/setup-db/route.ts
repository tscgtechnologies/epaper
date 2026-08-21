import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    // 1. Create/Upsert Admin User
    const passwordHash = await bcrypt.hash("admin123", 10);
    const admin = await db.user.upsert({
      where: { email: "admin@epaper.com" },
      update: { passwordHash },
      create: {
        email: "admin@epaper.com",
        name: "Super Admin",
        passwordHash,
        role: "ADMIN",
      },
    });

    // 2. Create Default Newspaper
    const newspaper = await db.newspaper.upsert({
      where: { slug: "newspaper-epaper" },
      update: {},
      create: {
        name: "NewsPaper ePaper",
        slug: "newspaper-epaper",
        logoUrl: "/logo.png",
        primaryColor: "#1e3a8a",
        active: true,
      },
    });

    // 3. Create Edition Categories
    const mainCat = await db.editionCategory.upsert({
      where: { slug: "main-editions" },
      update: {},
      create: {
        name: "Main Editions",
        slug: "main-editions",
        displayOrder: 1,
      },
    });

    const distCat = await db.editionCategory.upsert({
      where: { slug: "district-editions" },
      update: {},
      create: {
        name: "District Editions",
        slug: "district-editions",
        displayOrder: 2,
      },
    });

    // 4. Create Initial Editions
    const editionsData = [
      {
        name: "Hyderabad Main",
        slug: "hyderabad-main",
        categoryId: mainCat.id,
        state: "Telangana",
        city: "Hyderabad",
        displayOrder: 1,
      },
      {
        name: "Telangana Main",
        slug: "telangana-main",
        categoryId: mainCat.id,
        state: "Telangana",
        displayOrder: 2,
      },
      {
        name: "Andhra Pradesh Main",
        slug: "andhra-pradesh-main",
        categoryId: mainCat.id,
        state: "Andhra Pradesh",
        displayOrder: 3,
      },
      {
        name: "Rangareddy District",
        slug: "rangareddy-district",
        categoryId: distCat.id,
        state: "Telangana",
        district: "Rangareddy",
        displayOrder: 4,
      },
      {
        name: "Medchal District",
        slug: "medchal-district",
        categoryId: distCat.id,
        state: "Telangana",
        district: "Medchal",
        displayOrder: 5,
      },
    ];

    for (const ed of editionsData) {
      await db.edition.upsert({
        where: { slug: ed.slug },
        update: {},
        create: {
          newspaperId: newspaper.id,
          categoryId: ed.categoryId,
          name: ed.name,
          slug: ed.slug,
          state: ed.state,
          district: ed.district,
          city: ed.city,
          displayOrder: ed.displayOrder,
          active: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully!",
      adminUser: admin.email,
      defaultCredentials: "admin@epaper.com / admin123",
    });
  } catch (error: any) {
    console.error("Setup DB Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Could not seed database. Please check MySQL tables and DATABASE_URL string.",
      },
      { status: 500 }
    );
  }
}

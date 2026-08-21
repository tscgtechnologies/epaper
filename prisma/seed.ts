import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Admin User
  const passwordHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@epaper.com" },
    update: { passwordHash },
    create: {
      email: "admin@epaper.com",
      name: "Super Admin",
      passwordHash,
      role: Role.ADMIN,
    },
  });
  console.log("Admin user created:", admin.email);

  // 2. Create Default Newspaper
  const newspaper = await prisma.newspaper.upsert({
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
  console.log("Newspaper created:", newspaper.name);

  // 3. Create Edition Categories
  const mainCat = await prisma.editionCategory.upsert({
    where: { slug: "main-editions" },
    update: {},
    create: {
      name: "Main Editions",
      slug: "main-editions",
      displayOrder: 1,
    },
  });

  const distCat = await prisma.editionCategory.upsert({
    where: { slug: "district-editions" },
    update: {},
    create: {
      name: "District Editions",
      slug: "district-editions",
      displayOrder: 2,
    },
  });

  const specCat = await prisma.editionCategory.upsert({
    where: { slug: "special-editions" },
    update: {},
    create: {
      name: "Special Editions",
      slug: "special-editions",
      displayOrder: 3,
    },
  });

  console.log("Edition categories created");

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
    {
      name: "Nalgonda District",
      slug: "nalgonda-district",
      categoryId: distCat.id,
      state: "Telangana",
      district: "Nalgonda",
      displayOrder: 6,
    },
  ];

  for (const ed of editionsData) {
    await prisma.edition.upsert({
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

  console.log("Editions created successfully.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

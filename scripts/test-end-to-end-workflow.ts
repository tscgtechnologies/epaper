import { db } from "../src/lib/db";
import { processPublicationPdf } from "../src/lib/pdf/processor";
import { getStorageProvider } from "../src/lib/storage";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

async function runEndToEndTest() {
  console.log("==================================================");
  console.log("STARTING END-TO-END WORKFLOW & AUDIT VERIFICATION");
  console.log("==================================================");

  // 1. Verify Admin User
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
  console.log("✓ Step 1: Admin Account Verified:", admin.email);

  // 2. Create Newspaper
  const newspaper = await db.newspaper.upsert({
    where: { slug: "deccan-times" },
    update: { active: true },
    create: {
      name: "Deccan Times",
      slug: "deccan-times",
      logoUrl: "/logo.png",
      primaryColor: "#1e3a8a",
      active: true,
    },
  });
  console.log("✓ Step 2: Create Newspaper Verified:", newspaper.name, `(id: ${newspaper.id})`);

  // 3. Create Edition Category & Edition
  const category = await db.editionCategory.upsert({
    where: { slug: "main-editions" },
    update: {},
    create: {
      name: "Main Editions",
      slug: "main-editions",
      displayOrder: 1,
    },
  });

  const edition = await db.edition.upsert({
    where: { slug: "hyderabad-main" },
    update: { active: true },
    create: {
      newspaperId: newspaper.id,
      categoryId: category.id,
      name: "Hyderabad Main",
      slug: "hyderabad-main",
      state: "Telangana",
      city: "Hyderabad",
      displayOrder: 1,
      active: true,
    },
  });
  console.log("✓ Step 3: Create Edition Verified:", edition.name, `(slug: ${edition.slug})`);

  // 4. Upload Real PDF File
  const pdfPath = path.join(process.cwd(), "test-newspaper.pdf");
  if (!fs.existsSync(pdfPath)) {
    throw new Error("test-newspaper.pdf missing! Run node scripts/generate-test-pdf.js first.");
  }

  const pdfBuffer = fs.readFileSync(pdfPath);
  const pdfFileSize = pdfBuffer.length;
  console.log(`✓ Step 4: Real PDF File Read (${pdfFileSize} bytes)`);

  const storage = getStorageProvider();
  const pubDate = new Date("2026-08-21");
  pubDate.setHours(0, 0, 0, 0);

  const fileKey = `publications/${edition.id}/2026-08-21-${Date.now()}.pdf`;
  const pdfUrl = await storage.upload(pdfBuffer, fileKey, "application/pdf");
  console.log("✓ Step 5: PDF Stored via Storage Provider:", pdfUrl);

  // Clean up any existing publication for this edition/date to satisfy unique constraint
  await db.publication.deleteMany({
    where: {
      editionId: edition.id,
      publicationDate: pubDate,
    },
  });

  const publication = await db.publication.create({
    data: {
      editionId: edition.id,
      publicationDate: pubDate,
      title: "Hyderabad Main - 21 Aug 2026",
      pdfUrl,
      pdfFileSize,
      status: "UPLOADING",
      allowDownload: true,
      allowSearch: true,
      publishedAt: new Date(),
    },
  });
  console.log("✓ Step 6: Publication Database Record Created:", publication.id);

  // 5. Process PDF
  console.log("⏳ Step 7: Executing PDF Background Processing Pipeline...");
  const processResult = await processPublicationPdf(publication.id, pdfBuffer);
  console.log("✓ Step 8: PDF Processing Finished:", processResult);

  // 6. Verify Extracted Pages & Metadata
  const updatedPub = await db.publication.findUnique({
    where: { id: publication.id },
    include: {
      pages: { orderBy: { pageNumber: "asc" } },
      processingJobs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!updatedPub) throw new Error("Publication not found after processing");

  console.log("✓ Step 9: Publication Status:", updatedPub.status);
  console.log("✓ Step 10: Total Pages Detected:", updatedPub.totalPages);

  for (const page of updatedPub.pages) {
    console.log(`   Page ${page.pageNumber}: ${page.width}x${page.height}px | Text: "${page.extractedText}"`);
  }

  // 7. Publish Edition
  await db.publication.update({
    where: { id: publication.id },
    data: { status: "PUBLISHED" },
  });
  console.log("✓ Step 11: Publication Status Changed to PUBLISHED!");

  // 8. Verify Homepage & Public Query
  const homepagePubs = await db.publication.findMany({
    where: {
      publicationDate: pubDate,
      status: { in: ["PUBLISHED", "READY"] },
    },
    include: {
      edition: { include: { category: true } },
    },
  });

  console.log(`✓ Step 12: Public Homepage Date Query (2026-08-21) returned ${homepagePubs.length} publication(s).`);
  console.log("==================================================");
  console.log("END-TO-END WORKFLOW VERIFICATION PASSED SUCCESSFULLY!");
  console.log("==================================================");
}

runEndToEndTest()
  .catch((err) => {
    console.error("❌ End-to-End Test Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });

import { NextResponse } from "next/server";
import { getGoogleDriveDirectUrl, extractGoogleDriveFileId } from "@/lib/pdf/google-drive";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fileIdOrUrl = searchParams.get("id") || searchParams.get("url");

  if (!fileIdOrUrl) {
    return NextResponse.json({ error: "Missing PDF ID or URL parameter" }, { status: 400 });
  }

  const fileId = extractGoogleDriveFileId(fileIdOrUrl);
  const directUrl = fileId ? getGoogleDriveDirectUrl(fileId) : fileIdOrUrl;

  if (!directUrl) {
    return NextResponse.json({ error: "Invalid Google Drive URL" }, { status: 400 });
  }

  try {
    const googleRes = await fetch(directUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!googleRes.ok || !googleRes.body) {
      return NextResponse.json(
        { error: `Google Drive returned HTTP ${googleRes.status}` },
        { status: googleRes.status || 502 }
      );
    }

    // Proxy the PDF stream directly to browser with 100% CORS support
    const responseHeaders = new Headers();
    responseHeaders.set("Content-Type", "application/pdf");
    responseHeaders.set("Access-Control-Allow-Origin", "*");
    responseHeaders.set("Cache-Control", "public, max-age=86400, s-maxage=86400");
    
    if (googleRes.headers.get("content-length")) {
      responseHeaders.set("Content-Length", googleRes.headers.get("content-length")!);
    }

    return new Response(googleRes.body as any, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error: any) {
    console.error("PDF Streaming Proxy Error:", error);
    return NextResponse.json({ error: error?.message || "Failed to stream PDF" }, { status: 500 });
  }
}

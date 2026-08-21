/**
 * Utility to parse and convert Google Drive sharing links to direct PDF download URLs
 */

export function extractGoogleDriveFileId(url: string): string | null {
  if (!url) return null;

  // Match pattern: drive.google.com/file/d/{FILE_ID}/...
  const fileDMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) return fileDMatch[1];

  // Match pattern: drive.google.com/open?id={FILE_ID} or uc?id={FILE_ID}
  const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch && idParamMatch[1]) return idParamMatch[1];

  // If raw file ID is passed directly
  if (/^[a-zA-Z0-9_-]{25,}$/.test(url.trim())) {
    return url.trim();
  }

  return null;
}

export function getGoogleDriveDirectUrl(fileIdOrUrl: string): string | null {
  const fileId = extractGoogleDriveFileId(fileIdOrUrl);
  if (!fileId) return null;
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

export async function fetchGoogleDrivePdfBuffer(driveUrl: string): Promise<Buffer> {
  const directUrl = getGoogleDriveDirectUrl(driveUrl);
  if (!directUrl) {
    throw new Error("Invalid Google Drive URL. Please make sure to share a valid Google Drive file link.");
  }

  const res = await fetch(directUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch PDF from Google Drive (HTTP ${res.status}). Make sure file sharing is set to 'Anyone with the link can view'.`);
  }

  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Check PDF magic header bytes %PDF
  if (buffer.length < 4 || buffer.toString("utf8", 0, 4) !== "%PDF") {
    throw new Error("The file downloaded from Google Drive is not a valid PDF document. Ensure Google Drive sharing permission is set to 'Anyone with the link'.");
  }

  return buffer;
}
